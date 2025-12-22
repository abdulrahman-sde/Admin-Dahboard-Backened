import { Router } from "express";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  login,
  register,
  logout,
} from "../../controllers/storefront/auth.controller.js";

const router = Router();

router.post("/login", asyncHandler(login));
router.post("/register", asyncHandler(register));
router.post("/logout", asyncHandler(logout));

export default router;
