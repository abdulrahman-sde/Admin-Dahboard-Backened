import type { Request, Response } from "express";
import * as categoryService from "../../services/categories/categories.service.js";
import { successResponse, paginatedResponse } from "../../utils/response.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "../../utils/validators/category.validator.js";
import { ValidationError } from "../../utils/errors.js";
import requestIpAlt from "request-ip"; // TEMPORARILY COMMENTED
import { getNormalizedHeaders } from "../../utils/header.utils.js";

export const getAllCategories = async (
  req: Request,
  res: Response
): Promise<void> => {
  const result = await categoryService.getAllCategories();
  res.json(successResponse(result, "Categories retrieved successfully"));
};

export const getCategoryById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  if (!id) throw new ValidationError("ID is required");

  const category = await categoryService.getCategoryById(id);

  res.json(successResponse(category, "Category retrieved successfully"));
};

export const getCategoryBySlug = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { slug } = req.params;
  if (!slug) throw new ValidationError("Slug is required");

  const category = await categoryService.getCategoryBySlug(slug);

  res.json(successResponse(category, "Category retrieved successfully"));
};

export const createCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  const validatedData = createCategorySchema.parse(req.body);

  const category = await categoryService.createCategory({
    name: validatedData.name,
    slug: validatedData.slug,
    description: validatedData.description,
    image: validatedData.image,
  });

  res
    .status(201)
    .json(successResponse(category, "Category created successfully"));
};

export const updateCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  if (!id) throw new Error("ID is required");

  const validatedData = updateCategorySchema.parse(req.body);

  const category = await categoryService.updateCategory(id, validatedData);

  res.json(successResponse(category, "Category updated successfully"));
};

export const deleteCategory = async (
  req: Request,
  res: Response
): Promise<void> => {
  const { id } = req.params;
  if (!id) throw new ValidationError("ID is required");

  const result = await categoryService.deleteCategory(id);

  res.json(successResponse(result, result.message));
};
