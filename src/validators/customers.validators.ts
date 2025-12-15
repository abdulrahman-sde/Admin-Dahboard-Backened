import z from "zod";

export const customerQuerySchema = z.object({
  status: z.preprocess(
    (v) => (v === undefined ? undefined : String(v)),
    z.enum(["ACTIVE", "INACTIVE", "VIP"]).optional()
  ),
});
