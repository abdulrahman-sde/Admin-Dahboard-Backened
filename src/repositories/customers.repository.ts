import { prisma } from "../lib/prisma.js";
import type { Customer, Prisma } from "@prisma/client";
import type { SafeCustomer } from "../types/auth.types.js";

/**
 * Customer Repository - Data access layer for Customer model
 */
export const customerRepository = {
  /**
   * Find customer by ID (Secure)
   */
  async findById(id: string): Promise<SafeCustomer | null> {
    return prisma.customer.findUnique({
      where: { id },
      omit: { password: true },
    });
  },

  /**
   * Find customer by email
   */
  async findByEmail(email: string): Promise<Customer | null> {
    return prisma.customer.findUnique({ where: { email } });
  },

  /**
   * Create new customer
   */
  async create(data: Prisma.CustomerCreateInput): Promise<SafeCustomer> {
    return prisma.customer.create({ data, omit: { password: true } });
  },

  /**
   * Update customer
   */
  async update(
    id: string,
    data: Prisma.CustomerUpdateInput
  ): Promise<SafeCustomer> {
    return prisma.customer.update({
      where: { id },
      data,
      omit: { password: true }, // Ensure we don't return password even on update
    });
  },

  /**
   * Update Customer Analytics (Fire & Forget Support)
   */
  async updateStats(id: string, amount: number) {
    return prisma.customer.update({
      where: { id },
      data: {
        totalOrders: { increment: 1 },
        totalSpent: { increment: amount },
        lastOrderDate: new Date(),
      },
      select: { id: true }, // Minimal return
    });
  },

  /**
   * Delete customer (soft delete)
   */
  async delete(id: string): Promise<Customer> {
    return prisma.customer.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },

  /**
   * Find many customers with pagination
   */
  async findMany(params: {
    skip?: number;
    take?: number;
    where?: Prisma.CustomerWhereInput;
    orderBy?: Prisma.CustomerOrderByWithRelationInput;
  }): Promise<{ customers: Customer[]; total: number }> {
    const { skip, take, where, orderBy } = params;

    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        where,
        orderBy,
        skip,
        take,
      }),
      prisma.customer.count({ where }),
    ]);

    return { customers, total };
  },

  /**
   * Dashboard List Optimized Query
   */
  async findAll(params: {
    skip: number;
    take: number;
    where: Prisma.CustomerWhereInput;
    orderBy: Prisma.CustomerOrderByWithRelationInput;
  }) {
    const [customers, total] = await Promise.all([
      prisma.customer.findMany({
        skip: params.skip,
        take: params.take,
        where: params.where,
        orderBy: params.orderBy,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          status: true,
          totalOrders: true,
          totalSpent: true,
          createdAt: true,
        },
      }),
      prisma.customer.count({ where: params.where }),
    ]);

    return { customers, total };
  },

  /**
   * Convert guest customer to registered
   */
  async convertGuestToRegistered(
    email: string,
    password: string
  ): Promise<SafeCustomer> {
    return prisma.customer.update({
      where: { email },
      data: {
        password,
        isGuest: false,
      },
      omit: {
        password: true,
      },
    });
  },
};
