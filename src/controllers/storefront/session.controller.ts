import type { Request, Response, NextFunction } from "express";
import { trackEvent } from "../../services/session/session.service.js";
import { CreateSessionEventSchema } from "../../validators/session.validator.js";
import { successResponse } from "../../utils/response.js";

export const createSessionEvent = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const validatedData = CreateSessionEventSchema.parse({
    ...req.body,
    sessionId: req.session?.sessionId,
  });

  const event = await trackEvent(validatedData);
  res
    .status(200)
    .json(successResponse(event, "Session event tracked successfully"));
};
