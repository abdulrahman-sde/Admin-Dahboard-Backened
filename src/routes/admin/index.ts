import { Router } from "express";
import authRoutes from "./auth.routes.js";
import categoriesRoutes from "./categories.routes.js";
import productsRoutes from "./products.routes.js";
import customersRoutes from "./customers.routes.js";
import searchRoutes from "./search.routes.js";
import ordersRoutes from "./orders.route.js";
import couponsRoutes from "./coupons.routes.js";
import sessionRoutes from "./session.routes.js";

const router = Router();

router.use("/auth", authRoutes);

router.use("/categories", categoriesRoutes);
router.use("/products", productsRoutes);
router.use("/customers", customersRoutes);
router.use("/search", searchRoutes);
router.use("/orders", ordersRoutes);
router.use("/coupons", couponsRoutes);
router.use("/sessions", sessionRoutes);

export default router;
