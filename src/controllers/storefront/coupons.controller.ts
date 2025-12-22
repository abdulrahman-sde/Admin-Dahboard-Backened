import type { Request, Response } from "express";
import { successResponse } from "../../utils/response.js";
import { z } from "zod";
import { validateAndApplyCoupon } from "../../services/coupons/coupon-application.service.js";

/**
 * Validate a coupon code and return the discount amount
 * POST /api/storefront/coupons/validate
 * Body: { couponCode: string, subtotal: number, shippingFee: number }
 */
export const validateCoupon = async (req: Request, res: Response) => {
  const schema = z.object({
    couponCode: z.string().min(1, "Coupon code is required"),
    subtotal: z.number().positive("Subtotal must be positive"),
    shippingFee: z
      .number()
      .nonnegative("Shipping fee must be non-negative")
      .default(0),
  });

  const { couponCode, subtotal, shippingFee } = schema.parse(req.body);

  const result = await validateAndApplyCoupon(
    couponCode,
    subtotal,
    shippingFee
  );

  return res.json(
    successResponse(
      {
        valid: true,
        couponCode: result.coupon.code,
        couponName: result.coupon.name,
        couponType: result.coupon.type,
        discountAmount: result.discountAmount,
        finalTotal: subtotal + shippingFee - result.discountAmount,
      },
      "Coupon is valid"
    )
  );
};

export default { validateCoupon };
