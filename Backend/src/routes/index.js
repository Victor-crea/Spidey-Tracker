import { Router } from "express";
import authRoutes from "./auth.routes.js";
import categoryRoutes from "./category.routes.js";
import priorityRoutes from "./priority.routes.js";
import villainRoutes from "./villain.routes.js";
import incidentRoutes from "./incident.routes.js";
import zoneRoutes from "./zone.routes.js";
import userRoutes from "./user.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok", service: "spidey-tracker-api" }));
router.use("/auth", authRoutes);
router.use("/categories", categoryRoutes);
router.use("/priorities", priorityRoutes);
router.use("/villains", villainRoutes);
router.use("/incidents", incidentRoutes);
router.use("/zones", zoneRoutes);
router.use("/users", userRoutes);

export default router;
