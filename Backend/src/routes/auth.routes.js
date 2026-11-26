import { Router } from "express";
import { authService } from "../services/auth.service.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { loginSchema, registerSchema } from "../validators/auth.validator.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();

// POST /api/auth/register -> 201 { token, user }
router.post(
  "/register",
  validate(registerSchema),
  asyncHandler(async (req, res) => res.status(201).json(await authService.register(req.body))),
);

// POST /api/auth/login -> 200 { token, user } | 401 si los datos son incorrectos
router.post(
  "/login",
  validate(loginSchema),
  asyncHandler(async (req, res) => res.json(await authService.login(req.body))),
);

// GET /api/auth/me -> usuario de la sesión (sirve para restaurar la sesión al recargar)
router.get("/me", requireAuth, (req, res) => res.json(req.user));

export default router;
