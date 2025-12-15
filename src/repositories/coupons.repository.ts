import { prisma } from "../lib/prisma.js";
import type { Prisma, Coupon } from "@prisma/client";

export const couponsRepository = {
  /**
   * Find by ID
   */
  async findById(id: string): Promise<Coupon | null> {
    return prisma.coupon.findUnique({ where: { id } });
  },

  /**
   * Find by Code (for uniqueness check or applying at checkout)
   */
  async findByCode(code: string): Promise<Coupon | null> {
    return prisma.coupon.findUnique({ where: { code } });
  },

  /**
   * Create Coupon
   */
  async create(data: Prisma.CouponCreateInput): Promise<Coupon> {
    return prisma.coupon.create({ data });
  },

  /**
   * Update Coupon
   */
  async update(id: string, data: Prisma.CouponUpdateInput): Promise<Coupon> {
    return prisma.coupon.update({ where: { id }, data });
  },

  /**
   * Delete Coupon
   */
  async delete(id: string): Promise<Coupon> {
    return prisma.coupon.delete({ where: { id } });
  },

  /**
   * Find Many (Dashboard List)
   */
  async findAll(params: {
    skip: number;
    take: number;
    where: Prisma.CouponWhereInput;
    orderBy: Prisma.CouponOrderByWithRelationInput;
  }) {
    const [coupons, total] = await Promise.all([
      prisma.coupon.findMany({
        skip: params.skip,
        take: params.take,
        where: params.where,
        orderBy: params.orderBy,
      }),
      prisma.coupon.count({ where: params.where }),
    ]);

    return { coupons, total };
  },

  /**
   * Increment Usage (called on successful checkout)
   */
  async incrementUsage(id: string) {
    return prisma.coupon.update({
      where: { id },
      data: { usageCount: { increment: 1 } },
      select: { id: true, usageCount: true },
    });
  },
};
