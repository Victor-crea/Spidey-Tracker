import { z } from "zod";

export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Identificador inválido");
export const dateString = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe ser AAAA-MM-DD");

/** Los filtros vacíos ("?category=") se tratan como "sin filtro". */
export const optionalFilter = (schema) =>
  z.preprocess((value) => (value === "" ? undefined : value), schema.optional());
