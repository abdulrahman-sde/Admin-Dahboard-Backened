import { Router } from "express";
import authRoutes from "./auth.routes.js";
import orderRoutes from "./orders.route.js";

const router = Router();

// Public storefront routes
router.use("/auth", authRoutes);
router.use("/orders", orderRoutes);

export default router;
