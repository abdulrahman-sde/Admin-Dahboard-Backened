import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  listCustomers,
  getCustomer,
  updateCustomer,
  deleteCustomer,
  createCustomer,
} from "../../controllers/admin/customers.controller.js";

const router = Router();

// GET /api/admin/customers
router.get("/", asyncHandler(listCustomers));

// POST /api/admin/customers (Create)
router.post("/", asyncHandler(createCustomer));

// GET /api/admin/customers/:id
router.get("/:id", asyncHandler(getCustomer));

// PUT /api/admin/customers/:id
router.put("/:id", asyncHandler(updateCustomer));

// DELETE /api/admin/customers/:id
router.delete("/:id", asyncHandler(deleteCustomer));

export default router;
