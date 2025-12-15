import { z } from "zod";

const objectIdRule = (val: string) => /^[0-9a-fA-F]{24}$/.test(val);

export const customerInputSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email"),
  phone: z.string().min(6, "Phone number is required"),
});

export const addressSchema = z.object({
  street: z.string().min(1, "Street is required"),
  city: z.string().min(1, "City is required"),
  state: z.string().min(1, "State is required"),
  country: z.string().min(1, "Country is required"),
  postalCode: z.string().min(1, "Postal code is required"),
  isDefault: z.boolean().optional(),
  type: z.string().optional(),
});

export const orderItemInputSchema = z.object({
  productId: z.string().refine(objectIdRule, { message: "Invalid productId" }),
  quantity: z.number().int().min(1, "Quantity must be at least 1"),
  // Do NOT accept prices from the client. Server must compute `unitPrice` and `totalPrice`.
  productName: z.string().optional(),
  productImage: z.string().url().optional(),
});

export const paymentMethodSchema = z.enum([
  "CREDIT_CARD",
  "DEBIT_CARD",
  "PAYPAL",
  "BANK_TRANSFER",
  "CASH_ON_DELIVERY",
]);

export const createOrderInputSchema = z.object({
  customerId: z
    .string()
    .optional()
    .refine((v) => !v || objectIdRule(v), {
      message: "Invalid customerId",
    }),
  customer: customerInputSchema.optional(),
  sessionId: z.string().optional(),

  items: z.array(orderItemInputSchema).min(1, "At least one item is required"),

  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),

  paymentMethod: paymentMethodSchema,

  shippingFee: z.number().nonnegative().optional(),
  taxAmount: z.number().nonnegative().optional(),
  discount: z.number().nonnegative().optional(),

  notes: z.string().optional(),
  ipAddress: z.string().optional(),
  userAgent: z.string().optional(),
  country: z.string().optional(),
});

export const parseCreateOrderInput = (input: unknown) =>
  createOrderInputSchema.parse(input);

export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;
