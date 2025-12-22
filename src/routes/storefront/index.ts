import { Router } from "express";
import authRoutes from "./auth.routes.js";
import orderRoutes from "./orders.route.js";
import couponRoutes from "./coupons.routes.js";
import sessionRoutes from "./session.routes.js";
import { sessionMiddleware } from "../../middlewares/session.middleware.js";

const router = Router();

// Public storefront routes
router.use(sessionMiddleware);
router.use("/auth", authRoutes);
router.use("/orders", orderRoutes);
router.use("/coupons", couponRoutes);
router.use("/session", sessionRoutes);

export default router;
