import type { NextFunction, Request, Response } from "express";
import { parseCreateOrderInput } from "../../validators/order.validator.js";
import ordersService from "../../services/orders/orders.service.js";
import { successResponse } from "../../utils/response.js";

export const createOrder = async (req: Request, res: Response) => {
  const validated = parseCreateOrderInput(req.body);

  // Extract trusted request metadata
  const forwarded = (req.headers["x-forwarded-for"] as string) || "";
  const ip =
    forwarded.split(",")[0]?.trim() ||
    req.ip ||
    req.socket.remoteAddress ||
    undefined;
  const userAgent = req.get("user-agent") || undefined;
  const country = (req.headers["cf-ipcountry"] as string) || undefined;

  const payload = {
    ...validated,
    ipAddress: ip,
    userAgent,
    country,
  };

  const result = await ordersService.createOrder(payload);

  return res
    .status(200)
    .json(successResponse(result, "Order created successfully"));
};

import { getOrdersQuerySchema } from "../../validators/order-query.validator.js";

export const getOrders = async (req: Request, res: Response) => {
  // Validate Query Params
  const query = getOrdersQuerySchema.parse(req.query);

  // Fetch from Service
  const result = await ordersService.getOrders(query);

  return res
    .status(200)
    .json(successResponse(result, "Orders fetched successfully"));
};
