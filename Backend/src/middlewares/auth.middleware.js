import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/** Protege las rutas: exige "Authorization: Bearer <token>". Sin sesión -> 401. */
export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) throw new AppError("Debes iniciar sesión", 401);

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new AppError("Sesión inválida o expirada", 401);
  }

  const user = await User.findById(payload.sub);
  if (!user || !user.active) throw new AppError("Sesión inválida", 401);
  req.user = user;
  next();
});
