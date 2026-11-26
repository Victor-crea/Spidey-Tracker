import { env } from "../config/env.js";

/**
 * Manejo CENTRALIZADO de errores: todo error termina aquí y sale con el mismo formato
 * { status: "error", message, details? } y el código HTTP correcto.
 */
export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Error interno del servidor";
  let details = err.details;

  if (err.name === "ValidationError" && err.errors) {
    // Validación de Mongoose
    statusCode = 400;
    message = "Datos inválidos";
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Valor inválido para "${err.path}"`;
  } else if (err.code === 11000) {
    // Índice único violado (correo o nombre repetido)
    statusCode = 400;
    const field = Object.keys(err.keyPattern || {})[0];
    message = field === "email" ? "Ya existe una cuenta con ese correo" : "Ya existe un registro con ese nombre";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "El cuerpo de la petición no es un JSON válido";
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Sesión inválida o expirada";
  }

  if (statusCode >= 500) {
    console.error(err);
    if (env.isProduction) message = "Error interno del servidor";
  }

  const body = { status: "error", message };
  if (details) body.details = details;
  res.status(statusCode).json(body);
}
