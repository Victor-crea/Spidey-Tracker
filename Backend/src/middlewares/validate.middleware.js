import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

/** Valida req.body / req.query con un esquema Zod. Si falla -> 400 con el detalle de cada campo. */
export const validate =
  (schema, source = "body") =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));
      return next(new AppError("Datos inválidos", 400, details));
    }
    req[source] = result.data; // datos ya limpios (trim, tipos, etc.)
    next();
  };

/** Verifica que :id sea un ObjectId válido. */
export const validateObjectId =
  (param = "id") =>
  (req, res, next) => {
    if (!mongoose.isValidObjectId(req.params[param])) {
      return next(new AppError("Identificador inválido", 400));
    }
    next();
  };
