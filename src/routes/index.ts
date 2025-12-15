import { Router } from "express";
import adminRoutes from "./admin/index.js";
import storefrontRoutes from "./storefront/index.js";

const router = Router();

// Admin API routes - /api/admin/*
router.use("/admin", adminRoutes);

// Storefront/Customer API routes - /api/*
router.use("/", storefrontRoutes);

export default router;
