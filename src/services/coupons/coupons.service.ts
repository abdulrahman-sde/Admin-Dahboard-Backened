import { couponsRepository } from "../../repositories/coupons.repository.js";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import {
  ValidationError,
  NotFoundError,
  ConflictError,
} from "../../utils/errors.js";
import type {
  CreateCouponInput,
  UpdateCouponInput,
  GetCouponsQuery,
} from "../../validators/coupon.validator.js";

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

  // Counts for Tabs (Active, Expired)
  // Logic: "Active" usually means status=ACTIVE AND (endDate > now OR endDate is null)
  // But for simple tab counters based on Status Enum:
  const [allCount, activeCount, inactiveCount, expiredCount] =
    await Promise.all([
      prisma.coupon.count(),
      prisma.coupon.count({ where: { status: "ACTIVE" } }),
      prisma.coupon.count({ where: { status: "INACTIVE" } }),
      prisma.coupon.count({ where: { status: "EXPIRED" } }),
    ]);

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
    meta: {
      all: allCount,
      active: activeCount,
      inactive: inactiveCount,
      expired: expiredCount,
    },
  };
};

/**
 * Get Single
 */
export const getCouponById = async (id: string) => {
  const coupon = await couponsRepository.findById(id);
  if (!coupon) throw new NotFoundError("Coupon not found");
  return coupon;
};

/**
 * Create Coupon
 */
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

/**
 * Update Coupon
 */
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

/**
 * Delete Coupon
 */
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
