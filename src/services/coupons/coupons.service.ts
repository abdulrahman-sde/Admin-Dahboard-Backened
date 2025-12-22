import { couponsRepository } from "../../repositories/coupons.repository.js";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { NotFoundError, ConflictError } from "../../utils/errors.js";
import type {
  CreateCouponInput,
  UpdateCouponInput,
  GetCouponsQuery,
} from "../../utils/validators/coupon.validator.js";

/**
 * Fetch Coupons with Filtering
 */
export const getCoupons = async (query: GetCouponsQuery) => {
  const { page, limit, search, status, type, sortBy, sortOrder } = query;

  const where: Prisma.CouponWhereInput = {};
  const andConditions: Prisma.CouponWhereInput[] = [];

  // Search
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { code: { contains: search, mode: "insensitive" } },
    ];
  }

  // Filters
  if (status) andConditions.push({ status });
  if (type) andConditions.push({ type });

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  const skip = (page - 1) * limit;

  const { coupons, total } = await couponsRepository.findAll({
    skip,
    take: limit,
    where,
    orderBy: { [sortBy]: sortOrder },
  });

  return {
    data: coupons,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

export const getCouponById = async (id: string) => {
  const coupon = await couponsRepository.findById(id);
  if (!coupon) throw new NotFoundError("Coupon not found");
  return coupon;
};

export const createCoupon = async (input: CreateCouponInput) => {
  // Check Uniqueness
  const existing = await couponsRepository.findByCode(input.code);
  if (existing)
    throw new ConflictError(`Coupon code '${input.code}' already exists`);

  // Format Payload
  const data: Prisma.CouponCreateInput = {
    ...input,
    appliesTo: input.appliesTo ?? undefined, // Handle optional JSON
  };

  return await couponsRepository.create(data);
};

export const updateCoupon = async (id: string, input: UpdateCouponInput) => {
  const coupon = await couponsRepository.findById(id);
  if (!coupon) throw new NotFoundError("Coupon not found");

  // If code is changing, check uniqueness
  if (input.code && input.code !== coupon.code) {
    const existing = await couponsRepository.findByCode(input.code);
    if (existing)
      throw new ConflictError(`Coupon code '${input.code}' already exists`);
  }

  return await couponsRepository.update(id, input);
};

export const deleteCoupon = async (id: string) => {
  const coupon = await couponsRepository.findById(id);
  if (!coupon) throw new NotFoundError("Coupon not found");

  return await couponsRepository.delete(id);
};

export default {
  getCoupons,
  getCouponById,
  createCoupon,
  updateCoupon,
  deleteCoupon,
};
