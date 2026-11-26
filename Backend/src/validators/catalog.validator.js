import { z } from "zod";

/** Categorías, prioridades y villanos comparten el mismo formato. */
export const catalogSchema = z.object({
  name: z.string().trim().min(2, "Escribe al menos 2 caracteres").max(60),
  description: z.string().trim().min(3, "Agrega una descripción").max(250),
  color: z.enum(["cyan", "blue", "green", "amber", "red"]).default("cyan"),
});
