import type { Request, Response } from "express";
import customerService from "../../services/customers/customers.service.js";
import { successResponse, paginatedResponse } from "../../utils/response.js";
import {
  getCustomersQuerySchema,
  updateCustomerSchema,
  createCustomerSchema,
} from "../../validators/customer.validator.js";

import { ValidationError } from "../../utils/errors.js";

/**
 * List Customers (Admin)
 */
export const listCustomers = async (req: Request, res: Response) => {
  const query = getCustomersQuerySchema.parse(req.query);
  const { data, pagination, meta } = await customerService.getCustomers(query);

  res.json({
    ...paginatedResponse(data, pagination),
    meta,
  });
};

/**
 * Create Customer
 */
export const createCustomer = async (req: Request, res: Response) => {
  const body = createCustomerSchema.parse(req.body);
  const customer = await customerService.createCustomer(body);
  res
    .status(201)
    .json(successResponse(customer, "Customer created successfully"));
};

/**
 * Get Single Customer
 */
export const getCustomer = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) throw new ValidationError("Customer ID required");
  const customer = await customerService.getCustomerById(id);
  res.json(successResponse(customer));
};

/**
 * Update Customer
 */
export const updateCustomer = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) throw new ValidationError("Customer ID required");
  const body = updateCustomerSchema.parse(req.body);

  const updated = await customerService.updateCustomer(id, body);
  res.json(successResponse(updated, "Customer updated successfully"));
};

/**
 * Delete Customer
 */
export const deleteCustomer = async (req: Request, res: Response) => {
  const { id } = req.params;
  if (!id) throw new Error("Customer ID required");
  await customerService.deleteCustomer(id);
  res.json(successResponse(null, "Customer deleted"));
};
