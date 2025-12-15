import type { Request, Response } from "express";
import * as productsService from "../../services/products/products.service.js";
import { ValidationError } from "../../utils/errors.js";
import { paginatedResponse, successResponse } from "../../utils/response.js";
import {
  createProductSchema,
  getProductsQuerySchema,
  updateProductSchema,
} from "../../validators/product.validator.js";

// Removed unused getPaginationParams since validator handles it

export const getAllProducts = async (req: Request, res: Response) => {
  // 1. Validate Query Params
  const query = getProductsQuerySchema.parse(req.query);

  // 2. Fetch using robust Service Logic
  const result = await productsService.getProducts(query);

  // 3. Return Standard Response (Service now returns formatted { data, meta })
  res
    .status(200)
    .json(successResponse(result, "Products fetched successfully"));
};

export const getProductById = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) throw new ValidationError("Product id is required");
  const product = await productsService.getProductById(id);
  res
    .status(200)
    .json(successResponse(product, "Product retrieved successfully"));
};

export const createProduct = async (req: Request, res: Response) => {
  const validatedData = createProductSchema.parse(req.body);
  const product = await productsService.createProduct(validatedData);
  res
    .status(201)
    .json(successResponse(product, "Product created successfully"));
};

export const updateProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) throw new ValidationError("Product id is required");

  const validatedData = updateProductSchema.parse(req.body);
  const product = await productsService.updateProduct(id, validatedData);
  res
    .status(200)
    .json(successResponse(product, "Product updated successfully"));
};

export const deleteProduct = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) throw new ValidationError("Product id is required");

  await productsService.deleteProduct(id);
  res.status(200).json(successResponse(null, "Product deleted successfully"));
};
