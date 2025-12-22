import type { Request, Response } from "express";
import { successResponse, paginatedResponse } from "../../utils/response.js";
import ordersService from "../../services/orders/orders.service.js";
import { getOrdersQuerySchema } from "../../utils/validators/order.validator.js";
import { getNormalizedHeaders } from "../../utils/header.utils.js";
import requestIpAlt from "request-ip";
export const listOrders = async (req: Request, res: Response) => {
  // 1. Validate Admin Query Params
  const query = getOrdersQuerySchema.parse(req.query);
  const ip = requestIpAlt.getClientIp(req);
  const { userAgent, country, device } = getNormalizedHeaders(req.headers);
  console.log({
    userAgent,
    country,
    device,
    ip,
  });

  // 2. Fetch using shared Service Logic (Centralized Search/Filter)
  const { data, pagination, meta } = await ordersService.getOrders(query);

  return res.json({
    ...paginatedResponse(data, pagination),
    meta,
  });
};

export default { listOrders };
