import { prisma } from "../../lib/prisma.js";
import { productRepository } from "../../repositories/products.repository.js";
import { categoryRepository } from "../../repositories/categories.repository.js";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "../../validators/product.validator.js";
import { ValidationError, NotFoundError } from "../../utils/errors.js";

import type { Prisma } from "@prisma/client";

import type { GetProductsQuery } from "../../validators/product.validator.js";

export const getProducts = async (query: GetProductsQuery) => {
  const {
    page,
    limit,
    search,
    categoryId,
    status,
    isFeatured,
    hasDiscount,
    stockStatus,
    sortBy,
    sortOrder,
  } = query;

  const where: Prisma.ProductWhereInput = {};
  const andConditions: Prisma.ProductWhereInput[] = [];

  // 1. Search Logic
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { sku: { contains: search, mode: "insensitive" } },
    ];
  }

  // 2. Filters
  if (categoryId) andConditions.push({ categoryId });
  if (status) andConditions.push({ status });

  if (isFeatured) andConditions.push({ isFeatured: true });
  if (hasDiscount) andConditions.push({ discountPrice: { gt: 0 } });

  // 3. Stock Status Logic
  if (stockStatus) {
    if (stockStatus === "OUT_OF_STOCK") {
      andConditions.push({ stockQuantity: { lte: 0 } });
    } else if (stockStatus === "LOW_STOCK") {
      andConditions.push({ stockQuantity: { gt: 0, lte: 10 } });
    } else if (stockStatus === "IN_STOCK") {
      andConditions.push({ stockQuantity: { gt: 0 } });
    }
  }

  if (andConditions.length > 0) {
    where.AND = andConditions;
  }

  const skip = (page - 1) * limit;

  // Execute Main Query
  const { products, total } = await productRepository.getAll({
    skip,
    take: limit,
    where,
    orderBy: { [sortBy]: sortOrder },
  });

  // Calculate Meta Counts (Dashboard Badges)
  // Optimization: Run these in parallel only if needed, or cache them.
  // For now, we fetch them to power the UI tabs.
  const [totalProducts, featuredCount, onSaleCount, outOfStockCount] =
    await Promise.all([
      prisma.product.count(),
      prisma.product.count({ where: { isFeatured: true } }),
      prisma.product.count({ where: { discountPrice: { gt: 0 } } }),
      prisma.product.count({ where: { stockQuantity: { lte: 0 } } }),
    ]);

  return {
    data: products,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      counts: {
        all: totalProducts,
        featured: featuredCount,
        onSale: onSaleCount,
        outOfStock: outOfStockCount,
      },
    },
  };
};

export const getProductById = async (id: string) => {
  return await productRepository.findById(id);
};

export const createProduct = async (data: CreateProductInput) => {
  const categoryExists = await categoryRepository.existsById(data.categoryId);

  if (!categoryExists) {
    throw new ValidationError("Invalid category id");
  }
  return await productRepository.create(data);
};

export const updateProduct = async (id: string, data: UpdateProductInput) => {
  const product = await productRepository.findById(id);
  if (!product) {
    throw new NotFoundError("Product not found");
  }

  if (data.categoryId) {
    const categoryExists = await categoryRepository.existsById(data.categoryId);
    if (!categoryExists) {
      throw new ValidationError("Invalid category id");
    }
  }

  return await productRepository.update(id, data);
};

export const deleteProduct = async (id: string) => {
  const product = await productRepository.findById(id);
  if (!product) {
    throw new NotFoundError("Product not found");
  }

  return await productRepository.delete(id);
};
