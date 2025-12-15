import { z } from "zod";

// ============================================
// Query Validator (GET /customers)
// ============================================

export const getCustomersQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),

  search: z.string().optional(), // Search by Name, Email, Phone

  // Filters
  status: z.enum(["ACTIVE", "INACTIVE", "VIP"]).optional(),

  // Sorting
  sortBy: z
    .enum(["createdAt", "totalSpent", "totalOrders", "firstName"])
    .default("createdAt"),
  sortOrder: z.enum(["asc", "desc"]).default("desc"),
});

export type GetCustomersQuery = z.infer<typeof getCustomersQuerySchema>;

// ============================================
// Create Validator (POST /customers)
// ============================================

const addressSchema = z.object({
  street: z.string().min(1, "Street Address is required"),
  address2: z.string().optional(),
  city: z.string().min(1, "City is required"),
  state: z.string().optional(),
  postalCode: z.string().min(1, "Postal Code is required"),
  country: z.string().min(1, "Country is required"),
  phone: z.string().optional(),
});

export const createCustomerSchema = z.object({
  firstName: z.string().min(1, "First Name is required"),
  lastName: z.string().min(1, "Last Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),

  notes: z.string().optional(),

  // The UI shows a single address block, so we accept one address
  // which the backend will append to the addresses array.
  address: addressSchema.optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;

// ============================================
// Update Validator (PUT /customers/:id)
// ============================================

export const updateCustomerSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),

  status: z.enum(["ACTIVE", "INACTIVE", "VIP"]).optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),

  // Address updates could go here too, but usually handled separately or embedded
  isGuest: z.boolean().optional(),
});

export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
