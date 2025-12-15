import { ordersRepository } from "../../repositories/orders.repository.js";
import { customerRepository } from "../../repositories/customers.repository.js";
import { productRepository } from "../../repositories/products.repository.js";
import type { CreateOrderInput } from "../../validators/order.validator.js";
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
import { prisma } from "../../lib/prisma.js";
import type { Prisma } from "@prisma/client";

export const createOrder = async (
  input: CreateOrderInput
): Promise<OrderCreationResult> => {
  // 2. Fetch products & Validate Stock
  const productIds = input.items.map((it) => it.productId);
  const products = await ordersRepository.findProductsByIds(productIds);
  const productById = new Map(products.map((p) => [p.id, p]));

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
      unitPrice: prod.price,
      totalPrice: prod.price * it.quantity,
      productName: it.productName ?? prod.name,
      productImage: it.productImage ?? prod.thumbnail ?? undefined,
      productSku: prod.sku ?? undefined,
    };
  });

  // 3. Calculate Pricing
  const pricing = calculateOrderPricing({
    items: serverItems,
    shippingFee: input.shippingFee,
    taxRate: 0, // In future, fetch tax rate based on location
    discountAmount: input.discount,
  });

  // 4. Handle Customer (Guest vs Registered)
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

  // 5. Generate Numbers
  const orderNumber = generateOrderNumber();
  const transactionNumber = generateTransactionNumber();

  // 6. DB Records (No Gateway Logic)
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

    // Status
    fulfillmentStatus: "PENDING",
    paymentStatus: "PENDING", // Pending manual confirmation or simple capture
    paymentMethod: input.paymentMethod,

    // Address & Meta
    // Address & Meta
    shippingAddress: {
      ...input.shippingAddress,
      type: input.shippingAddress.type ?? "shipping",
      isDefault: input.shippingAddress.isDefault ?? false,
    },
    billingAddress: input.billingAddress
      ? {
          ...input.billingAddress,
          type: input.billingAddress.type ?? "billing",
          isDefault: input.billingAddress.isDefault ?? false,
        }
      : {
          ...input.shippingAddress,
          type: "billing",
          isDefault: false,
        },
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

  // 7. Atomic Commit
  const { order } = await ordersRepository.createOrderRecord({
    orderData,
    orderItems: serverItems,
    transactionData,
  });

  // 8. Background Updates (Fire & Forget - Denormalization)
  (async () => {
    try {
      // Update Customer Stats
      await customerRepository.updateStats(customerId, order.totalAmount);

      // Update Product Stats (Total Sales)
      await Promise.all(
        serverItems.map((item) =>
          productRepository.incrementSales(item.productId, item.quantity)
        )
      );
    } catch (error) {
      console.error(
        "⚠️ Background Stats Update Failed for Order:",
        order.id,
        error
      );
      // We purposefully suppress this error so it doesn't crash the server,
      // as the main order was already created successfully.
    }
  })();

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    totalAmount: order.totalAmount,
  };
};

// New: Fetch Orders with Filtering
import type { GetOrdersQuery } from "../../validators/order-query.validator.js";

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
  if (startDate || endDate) {
    andConditions.push({
      createdAt: {
        ...(startDate && { gte: new Date(startDate) }),
        ...(endDate && { lte: new Date(endDate) }),
      },
    });
  }

  // 4. Customer Scope
  if (customerId) {
    andConditions.push({ customerId });
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  const skip = (page - 1) * limit;

  const { orders, total } = await ordersRepository.findAll({
    skip,
    take: limit,
    where,
    orderBy: { [sortBy]: sortOrder },
  });

  // Calculate Tab Counts (For Dashboard Badges)
  const [allCount, pendingCount, completedCount, canceledCount] =
    await Promise.all([
      prisma.order.count(), // All
      prisma.order.count({ where: { fulfillmentStatus: "PENDING" } }),
      prisma.order.count({ where: { fulfillmentStatus: "DELIVERED" } }),
      prisma.order.count({ where: { fulfillmentStatus: "CANCELED" } }),
    ]);

  return {
    data: orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
    meta: {
      all: allCount,
      pending: pendingCount,
      completed: completedCount,
      canceled: canceledCount,
    },
  };
};

export default { createOrder, getOrders };
