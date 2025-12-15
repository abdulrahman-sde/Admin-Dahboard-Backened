import { z } from "zod";

export const getOrdersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),

  search: z.string().optional(), // Search by Order Number or Customer Name/Email

  // Status Filters
  fulfillmentStatus: z
    .enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELED"])
    .optional(),

  paymentStatus: z
    .enum(["PENDING", "COMPLETED", "FAILED", "REFUNDED"])
    .optional(),

  // Date Range
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),

  // User Scope
  customerId: z.string().optional(),

  // Sorting
  sortBy: z.enum(["createdAt", "totalAmount"]).default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type GetOrdersQuery = z.infer<typeof getOrdersQuerySchema>;
