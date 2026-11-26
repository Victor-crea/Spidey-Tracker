import { z } from "zod";
import { dateString, objectId, optionalFilter } from "./common.js";
import { isValidPosition } from "../utils/geojson.js";

const status = z.enum(["Detectada", "En persecución", "Neutralizada"]);

export const incidentSchema = z.object({
  name: z.string().trim().min(3, "Escribe al menos 3 caracteres").max(120),
  description: z.string().trim().min(10, "Escribe al menos 10 caracteres").max(1000),
  category: objectId,
  priority: objectId,
  // El villano es opcional (rescates sin villano): "", null o ausente = sin villano
  villain: z
    .union([objectId, z.literal(""), z.null()])
    .optional()
    .transform((v) => v || null),
  status: status.default("Detectada"),
  date: dateString,
  user: objectId.optional(), // si no se envía, se usa el usuario con sesión
  // GeoJSON Point: [longitud, latitud]
  location: z.object({
    type: z.literal("Point"),
    coordinates: z
      .array(z.number())
      .refine(isValidPosition, "Las coordenadas deben ser [longitud, latitud] válidas"),
  }),
});

/** Query params: ?search=&category=&priority=&villain=&user=&status=&date= */
export const incidentQuerySchema = z.object({
  search: optionalFilter(z.string().trim().max(120)),
  category: optionalFilter(objectId),
  priority: optionalFilter(objectId),
  villain: optionalFilter(objectId),
  user: optionalFilter(objectId),
  status: optionalFilter(status),
  date: optionalFilter(dateString),
});
