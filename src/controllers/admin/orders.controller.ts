import type { Request, Response } from "express";
import { successResponse, paginatedResponse } from "../../utils/response.js";
import { getOrdersQuerySchema } from "../../validators/order-query.validator.js";
import ordersService from "../../services/orders/orders.service.js";

export const listOrders = async (req: Request, res: Response) => {
  // 1. Validate Admin Query Params
  const query = getOrdersQuerySchema.parse(req.query);

  // 2. Fetch using shared Service Logic (Centralized Search/Filter)
  const { data, pagination, meta } = await ordersService.getOrders(query);

  return res.json({
    ...paginatedResponse(data, pagination),
    meta,
  });
};

export default { listOrders };
