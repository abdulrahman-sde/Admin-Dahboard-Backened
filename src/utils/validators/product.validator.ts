import { z } from "zod";

export const createProductSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase with hyphens"),
  sku: z.string().min(3, "SKU must be at least 3 characters"),
  description: z.string(),
  price: z.number().positive("Price must be positive"),
  costPrice: z.number().positive().optional(),
  discountPrice: z.number().positive().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  isUnlimitedStock: z.boolean().optional(),
  images: z.array(z.string().url()).optional(),
  thumbnail: z.string().url().optional(),
  categoryId: z
    .string()
    .min(1, "Category ID is required")
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid Category ID format"),
  tags: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(), // Simple colors
  status: z.enum(["ACTIVE", "INACTIVE", "DRAFT"]).optional(),
  isFeatured: z.boolean().optional(),
  // Availability window
  expirationStart: z.preprocess(
    (val) => (val ? new Date(val as string) : undefined),
    z.date().optional()
  ),
  expirationEnd: z.preprocess(
    (val) => (val ? new Date(val as string) : undefined),
    z.date().optional()
  ),
});

export const updateProductSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  sku: z.string().min(3).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  costPrice: z.number().positive().optional(),
  discountPrice: z.number().positive().optional(),
  stockQuantity: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  isUnlimitedStock: z.boolean().optional(),
  images: z.array(z.string().url()).optional(),
  thumbnail: z.string().url().optional(),
  categoryId: z
    .string()
    .optional()
    .refine((val) => !val || /^[0-9a-fA-F]{24}$/.test(val), {
      message: "Invalid Category ID format",
    }),
  tags: z.array(z.string()).optional(),
  colors: z.array(z.string()).optional(), // Simple colors
  status: z.enum(["ACTIVE", "INACTIVE", "DRAFT"]).optional(),
  isFeatured: z.boolean().optional(),
  // Availability window
  expirationStart: z.preprocess(
    (val) => (val ? new Date(val as string) : undefined),
    z.date().optional()
  ),
  expirationEnd: z.preprocess(
    (val) => (val ? new Date(val as string) : undefined),
    z.date().optional()
  ),
});

// New Robust Query Schema
export const getProductsQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),

  // Filters
  categoryId: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "DRAFT"]).optional(),

  // Specific Filters
  isFeatured: z.preprocess(
    (v) => v === "true" || v === true,
    z.boolean().optional()
  ),
  hasDiscount: z.preprocess(
    (v) => v === "true" || v === true,
    z.boolean().optional()
  ),
  stockStatus: z.enum(["IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"]).optional(),

  // Sorting
  sortBy: z
    .enum(["createdAt", "price", "stockQuantity", "totalSales"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type GetProductsQuery = z.infer<typeof getProductsQuerySchema>;

// ============================================
// Zod-Inferred Types (Single Source of Truth)
// ============================================

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ProductQueryInput = GetProductsQuery;
