import { AppError } from "../utils/AppError.js";

/** 404 para cualquier ruta que no exista. */
export const notFound = (req, res, next) => {
  next(new AppError(`Ruta no encontrada: ${req.method} ${req.originalUrl}`, 404));
};
