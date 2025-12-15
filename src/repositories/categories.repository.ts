import { prisma } from "../lib/prisma.js";
import type { Category } from "@prisma/client";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../validators/category.validator.js";

/**
 * Category Repository - Data access layer for Category model
 */
export const categoryRepository = {
  /**
   * Check if category exists by ID
   */
  async existsById(id: string): Promise<boolean> {
    const count = await prisma.category.count({ where: { id } });
    return count > 0;
  },

  /**
   * Find category by ID
   */
  async findById(id: string): Promise<Category | null> {
    return prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });
  },

  /**
   * Find category by slug
   */
  async findBySlug(slug: string): Promise<Category | null> {
    return prisma.category.findUnique({
      where: { slug },
      // include: {
      //   _count: {
      //     select: {
      //       products: true,
      //     },
      //   },
      // },
    });
  },

  /**
   * Find all categories with optional filters
   */
  async findMany(params: {
    where?: any;
    orderBy?: any;
  }): Promise<{ categories: Category[] }> {
    const { orderBy } = params;

    const categories = await prisma.category.findMany({
      ...(orderBy !== undefined && { orderBy }),
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });

    return { categories };
  },

  /**
   * Create new category
   */
  async create(data: CreateCategoryInput): Promise<Category> {
    return prisma.category.create({
      data,
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });
  },

  /**
   * Update category
   */
  async update(id: string, data: UpdateCategoryInput): Promise<Category> {
    return prisma.category.update({
      where: { id },
      data,
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
    });
  },

  /**
   * Delete category (soft delete)
   */
  async delete(id: string): Promise<Category> {
    return prisma.category.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  },

  /**
   * Check if category name exists
   */
  async existsByName(name: string): Promise<boolean> {
    const count = await prisma.category.count({
      where: {
        name,
      },
    });
    return count > 0;
  },

  /**
   * Check if category slug exists
   */
  async existsBySlug(slug: string): Promise<boolean> {
    const count = await prisma.category.count({
      where: {
        slug,
      },
    });
    return count > 0;
  },
};
