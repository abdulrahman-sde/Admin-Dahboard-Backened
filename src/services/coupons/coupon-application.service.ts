import { couponsRepository } from "../../repositories/coupons.repository.js";
import { ValidationError } from "../../utils/errors.js";
import type { Coupon } from "@prisma/client";

export interface CouponValidationResult {
  coupon: Coupon;
  discountAmount: number;
}

/**
 * Validate and calculate discount from a coupon code
 */
export const validateAndApplyCoupon = async (
  couponCode: string,
  subtotal: number,
  shippingFee: number
): Promise<CouponValidationResult> => {
  // 1. Find coupon by code
  const coupon = await couponsRepository.findByCode(couponCode);
  if (!coupon) {
    throw new ValidationError(`Invalid coupon code: ${couponCode}`);
  }

  // 2. Check status
  if (coupon.status !== "ACTIVE") {
    throw new ValidationError(`Coupon '${couponCode}' is not active`);
  }

  // 3. Check date validity
  const now = new Date();
  if (coupon.startDate > now) {
    throw new ValidationError(
      `Coupon '${couponCode}' is not yet valid. Valid from ${coupon.startDate.toDateString()}`
    );
  }

  if (coupon.endDate && coupon.endDate < now) {
    throw new ValidationError(
      `Coupon '${couponCode}' has expired on ${coupon.endDate.toDateString()}`
    );
  }

  // 4. Check usage limit
  if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) {
    throw new ValidationError(
      `Coupon '${couponCode}' has reached its usage limit`
    );
  }

  // 5. Calculate discount based on type
  let discountAmount = 0;

  switch (coupon.type) {
    case "FIXED":
    case "PRICE_DISCOUNT":
      // Fixed amount discount
      discountAmount = Math.min(coupon.value, subtotal);
      break;

    case "PERCENTAGE":
      // Percentage discount
      discountAmount = (subtotal * coupon.value) / 100;
      break;

    case "FREE_SHIPPING":
      // Free shipping discount
      discountAmount = shippingFee;
      break;

    default:
      throw new ValidationError(`Unsupported coupon type: ${coupon.type}`);
  }

  // Ensure discount is never negative
  discountAmount = Math.max(0, discountAmount);

  return {
    coupon,
    discountAmount,
  };
};

export default {
  validateAndApplyCoupon,
};
