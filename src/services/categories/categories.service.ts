import { categoryRepository } from "../../repositories/categories.repository.js";
import {
  NotFoundError,
  ConflictError,
  BadRequestError,
} from "../../utils/errors.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../../validators/category.validator.js";

/**
 * Category Service - Business logic for category management
 */

export const getAllCategories = async () => {
  const { categories } = await categoryRepository.findMany({
    orderBy: { sortOrder: "asc" },
  });

  return categories;
};

export const getCategoryById = async (id: string) => {
  const category = await categoryRepository.findById(id);

  if (!category) {
    throw new NotFoundError("Category not found");
  }

  return category;
};

export const getCategoryBySlug = async (slug: string) => {
  const category = await categoryRepository.findBySlug(slug);

  if (!category) {
    throw new NotFoundError("Category not found");
  }

  return category;
};

export const createCategory = async (input: CreateCategoryInput) => {
  // Check if category name already exists
  const nameExists = await categoryRepository.existsByName(input.name);
  if (nameExists) {
    throw new ConflictError("Category with this name already exists");
  }

  // Check if slug already exists
  const slugExists = await categoryRepository.existsBySlug(input.slug);
  if (slugExists) {
    throw new ConflictError("Category with this slug already exists");
  }

  const category = await categoryRepository.create({
    name: input.name,
    slug: input.slug,
    description: input.description,
    image: input.image,
    sortOrder: input.sortOrder || 0,
  });

  return category;
};

export const updateCategory = async (
  id: string,
  input: UpdateCategoryInput
) => {
  // Check if category exists
  const existingCategory = await categoryRepository.findById(id);
  if (!existingCategory) {
    throw new NotFoundError("Category not found");
  }

  // Check if new name conflicts
  if (input.name) {
    const nameExists = await categoryRepository.existsByName(input.name);
    if (nameExists) {
      throw new ConflictError("Category with this name already exists");
    }
  }

  // Check if new slug conflicts
  if (input.slug) {
    const slugExists = await categoryRepository.existsBySlug(input.slug);
    if (slugExists) {
      throw new ConflictError("Category with this slug already exists");
    }
  }

  const category = await categoryRepository.update(id, input);

  return category;
};

export const deleteCategory = async (id: string) => {
  // Check if category exists
  const category = await categoryRepository.findById(id);
  if (!category) {
    throw new NotFoundError("Category not found");
  }

  // Check if category has products
  if ((category as any)._count && (category as any)._count.products > 0) {
    throw new BadRequestError(
      `Cannot delete category with ${
        (category as any)._count.products
      } products. Please reassign or delete the products first.`
    );
  }

  await categoryRepository.delete(id);

  return { message: "Category deleted successfully" };
};
