import type { Request, Response } from "express";
import * as customerAuthService from "../../services/auth/customer.auth.service.js";
import { successResponse } from "../../utils/response.js";
import {
  loginCustomerSchema,
  registerCustomerSchema,
} from "../../utils/validators/auth.validator.js";

/**
 * Storefront Auth Controller
 */

export const login = async (req: Request, res: Response): Promise<void> => {
  const validatedData = loginCustomerSchema.parse(req.body);

  const result = await customerAuthService.loginCustomer(validatedData);

  res
    .cookie("accessToken", result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 15 * 60 * 1000,
    })
    .cookie("refreshToken", result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })
    .json(successResponse(result, "Login successful"));
};

export const register = async (req: Request, res: Response): Promise<void> => {
  const validatedData = registerCustomerSchema.parse(req.body);

  const result = await customerAuthService.registerCustomer(validatedData);

  res.status(201).json(successResponse(result, "Registration successful"));
};

export const logout = async (req: Request, res: Response): Promise<void> => {
  res
    .clearCookie("accessToken")
    .clearCookie("refreshToken")
    .json(successResponse(null, "Logged out successfully"));
};
