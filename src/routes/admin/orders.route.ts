import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import { listOrders } from "../../controllers/admin/orders.controller.js";

const router = Router();

router.get("/", asyncHandler(listOrders));

export default router;
