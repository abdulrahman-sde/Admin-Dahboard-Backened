import type { Request, Response } from "express";
import { registerSchema } from "../validators/authSchema.js";
import { ValidationError } from "../utils/errors.js";

export const register = async (req: Request, res: Response): Promise<void> => {
  const { email, password, name } = req.body;

  registerSchema.parse({ email, password, name });

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: {
      user: { email, name },
      token: "demo_token_here",
    },
  });
};
