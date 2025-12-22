import type { Request, Response, NextFunction } from "express";
import { getAllSessions } from "../../services/session/session.service.js";
import { successResponse } from "../../utils/response.js";

export const getSessions = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const sessions = await getAllSessions();
  res
    .status(200)
    .json(successResponse(sessions, "Sessions retrieved successfully"));
};
