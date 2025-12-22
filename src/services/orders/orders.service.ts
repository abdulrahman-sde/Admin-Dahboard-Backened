import { ordersRepository } from "../../repositories/orders.repository.js";
import { customerRepository } from "../../repositories/customers.repository.js";
import { productRepository } from "../../repositories/products.repository.js";
import { couponsRepository } from "../../repositories/coupons.repository.js";

import type {
  CreateOrderInput,
  GetOrdersQuery,
} from "../../utils/validators/order.validator.js";
import type {
  OrderCreationResult,
  ServerOrderItem,
} from "../../types/orders.types.js";
import { NotFoundError, ValidationError } from "../../utils/errors.js";
import { calculateOrderPricing } from "../../utils/pricing.utils.js";
import {
  generateOrderNumber,
  generateTransactionNumber,
} from "../../utils/order.utils.js";
import {
  getSkipTake,
  getPaginationMeta,
  buildDateRangeFilter,
} from "../../utils/query.utils.js";
import type { Prisma } from "@prisma/client";
import { validateAndApplyCoupon } from "../coupons/coupon-application.service.js";

export const createOrder = async (
  input: CreateOrderInput
): Promise<OrderCreationResult> => {
  //  Fetch products & Validate Stock

  const productIds = input.items.map((it) => it.productId);
  const products = await ordersRepository.findProductsByIds(productIds);
  const productById = new Map(products.map((p) => [p.id, p]));

  // actual order items but with the pricing details
  // because the client may send different prices
  // so we use the product price from the database

  const serverItems: ServerOrderItem[] = input.items.map((it) => {
    const prod = productById.get(it.productId);
    if (!prod) throw new NotFoundError(`Product not found: ${it.productId}`);

    // Stock Validation
    if (!prod.isUnlimitedStock) {
      const available = prod.stockQuantity ?? 0;
      if (available < it.quantity) {
        throw new ValidationError(
          `Insufficient stock for ${prod.name}. Available: ${available}, Requested: ${it.quantity}`
        );
      }
    }

    return {
      productId: it.productId,
      quantity: it.quantity,
      unitPrice: prod.price, // setting the price from the database
      totalPrice: prod.price * it.quantity,
      productName: it.productName ?? prod.name,
      productImage: it.productImage ?? prod.thumbnail ?? undefined,
      productSku: prod.sku ?? undefined,
    };
  });

  // 3. Calculate initial subtotal and shipping
  const subtotal = serverItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const shippingFee = input.shippingFee ?? 0;

  // 4. Apply Coupon (if provided)
  let discountAmount = input.discount ?? 0;
  let appliedCoupon: { id: string; code: string } | null = null;

  if (input.couponCode) {
    const couponResult = await validateAndApplyCoupon(
      input.couponCode,
      subtotal,
      shippingFee
    );
    discountAmount = couponResult.discountAmount;
    appliedCoupon = {
      id: couponResult.coupon.id,
      code: couponResult.coupon.code,
    };
  }

  // 5. Calculate Final Pricing
  const pricing = calculateOrderPricing({
    items: serverItems,
    shippingFee,
    taxRate: 0, // In future, fetch tax rate based on location
    discountAmount,
  });

  // 6. Handle Customer (Guest vs Registered)
  let customerId = input.customerId;
  if (!customerId) {
    if (input.customer) {
      const created = await ordersRepository.createGuestCustomer({
        firstName: input.customer.firstName,
        lastName: input.customer.lastName,
        email: input.customer.email,
        phone: input.customer.phone,
      });
      customerId = created.id;
    } else {
      throw new ValidationError(
        "Customer information is required for checkout"
      );
    }
  }

  // 7. Generate Numbers
  const orderNumber = generateOrderNumber();
  const transactionNumber = generateTransactionNumber();

  // 8. Preparing DB Records
  // Standardize the addresses.
  // We explicitly handle the default fallback for billing address here to keep the main object clean.
  const shippingAddress = {
    ...input.shippingAddress,
    isDefault: input.shippingAddress.isDefault ?? false,
  };

  const billingAddress = input.billingAddress
    ? {
        ...input.billingAddress,
        isDefault: input.billingAddress.isDefault ?? false,
      }
    : {
        ...shippingAddress,
        // We reuse the shipping address but ensure it's not set as default
        // since 'default' usually implies 'default shipping address'.
        isDefault: false,
      };

  const orderData: Prisma.OrderCreateInput = {
    orderNumber,
    customer: { connect: { id: customerId } },
    sessionId: input.sessionId,

    // Pricing
    subtotal: pricing.subtotal,
    taxAmount: pricing.taxAmount,
    shippingFee: pricing.shippingFee,
    discount: pricing.discount,
    totalAmount: pricing.totalAmount,

    // Coupon tracking
    couponId: appliedCoupon?.id,
    couponCode: appliedCoupon?.code,

    // Status
    fulfillmentStatus: "PENDING",
    paymentStatus: "PENDING", // Pending manual confirmation or simple capture
    paymentMethod: input.paymentMethod,

    // Address & Meta
    shippingAddress,
    billingAddress,
    notes: input.notes,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
    country: input.country,
  };

  const transactionData: Prisma.TransactionCreateInput = {
    transactionNumber,
    customer: { connect: { id: customerId } },
    order: { connect: undefined }, // Will be connected in repo

    amount: pricing.totalAmount,
    currency: "USD",
    paymentStatus: "PENDING",
    paymentMethod: input.paymentMethod,
    paymentGateway: "MANUAL", // No real gateway involved

    gatewayTransactionId: null,
    gatewayResponse: null,
  };

  // 9. Atomic Commit
  const { order } = await ordersRepository.createOrderRecord({
    orderData,
    orderItems: serverItems,
    transactionData,
  });

  // 10. Background Updates (Fire & Forget - Denormalization)
  (async () => {
    await Promise.all([
      customerRepository.updateStats(customerId, order.totalAmount),
      ...serverItems.map((item) =>
        productRepository.incrementSales(item.productId, item.quantity)
      ),
    ]);

    // Increment coupon usage if a coupon was applied
    if (appliedCoupon) {
      await couponsRepository.incrementUsage(appliedCoupon.id);
    }
  })();

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    totalAmount: order.totalAmount,
  };
};

export const getOrders = async (query: GetOrdersQuery) => {
  const {
    page,
    limit,
    search,
    fulfillmentStatus,
    paymentStatus,
    startDate,
    endDate,
    customerId,
    sortBy,
    sortOrder,
  } = query;

  const where: Prisma.OrderWhereInput = {};
  const andConditions: Prisma.OrderWhereInput[] = [];

  // 1. Search Logic (Order # or Customer Info)
  if (search) {
    where.OR = [
      { orderNumber: { contains: search, mode: "insensitive" } },
      {
        customer: {
          OR: [
            { firstName: { contains: search, mode: "insensitive" } },
            { lastName: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
          ],
        },
      },
    ];
  }

  // 2. Status Filters
  if (fulfillmentStatus) {
    andConditions.push({ fulfillmentStatus });
  }
  if (paymentStatus) {
    andConditions.push({ paymentStatus });
  }

  // 3. Date Range
  const dateFilter = buildDateRangeFilter(startDate, endDate);
  if (dateFilter) {
    andConditions.push({ createdAt: dateFilter });
  }

  // 4. Customer Scope
  if (customerId) {
    andConditions.push({ customerId });
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  const { skip, take } = getSkipTake({ page, limit });

  const { orders, total } = await ordersRepository.findAll({
    skip,
    take,
    where,
    orderBy: { [sortBy]: sortOrder },
  });

  // Calculate Tab Counts (For Dashboard Badges)
  const stats = await ordersRepository.getFilterCounts();

  return {
    data: orders,
    pagination: getPaginationMeta(total, { page, limit }),
    meta: {
      all: stats.all,
      pending: stats.pending,
      completed: stats.delivered,
      canceled: stats.canceled,
    },
  };
};

export default { createOrder, getOrders };
