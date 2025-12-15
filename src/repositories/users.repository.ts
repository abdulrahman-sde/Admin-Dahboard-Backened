import { prisma } from "../lib/prisma.js";
import type { User, Prisma } from "@prisma/client";

/**
 * User Repository - Data access layer for User model
 */
export const userRepository = {
  /**
   * Find user by ID
   */
  async findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  },

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  /**
   * Create new user
   */
  async create(data: Prisma.UserCreateInput): Promise<User> {
    return prisma.user.create({ data });
  },

  /**
   * Update user
   */
  async update(id: string, data: Prisma.UserUpdateInput): Promise<User> {
    return prisma.user.update({ where: { id }, data });
  },

  /**
   * Delete user (soft delete)
   */
  async delete(id: string): Promise<User> {
    return prisma.user.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },

  /**
   * Find many users with pagination
   */
  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.UserWhereInput;
    orderBy?: Prisma.UserOrderByWithRelationInput;
  }): Promise<{ users: User[]; total: number }> {
    const { skip, take, where, orderBy } = params;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        ...(skip !== undefined && { skip }),
        ...(take !== undefined && { take }),
        ...(where !== undefined && { where }),
        ...(orderBy !== undefined && { orderBy }),
      }),
      prisma.user.count({ ...(where !== undefined && { where }) }),
    ]);

    return { users, total };
  },
};
