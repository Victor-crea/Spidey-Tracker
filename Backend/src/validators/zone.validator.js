import { z } from "zod";
import { validatePolygonCoordinates } from "../utils/geojson.js";

export const zoneSchema = z.object({
  name: z.string().trim().min(2, "La zona necesita un nombre").max(60),
  geometry: z
    .object({
      type: z.literal("Polygon"),
      coordinates: z.array(z.array(z.array(z.number()))),
    })
    .superRefine((geometry, ctx) => {
      const error = validatePolygonCoordinates(geometry.coordinates);
      if (error) ctx.addIssue({ code: z.ZodIssueCode.custom, message: error, path: ["coordinates"] });
    }),
});
