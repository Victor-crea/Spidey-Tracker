import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(3, "Ingresa tu nombre completo").max(100),
  email: z.string().trim().toLowerCase().email("Ingresa un correo válido").max(255),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres").max(128),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Ingresa un correo válido"),
  password: z.string().min(1, "Ingresa tu contraseña"),
});

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(3, "Ingresa al menos 3 caracteres").max(100).optional(),
    email: z.string().trim().toLowerCase().email("Ingresa un correo válido").max(255).optional(),
    role: z.enum(["Spider-Man", "Aliado", "Analista"]).optional(),
    active: z.boolean().optional(),
  })
  .refine(
    (v) => Object.values(v).some((value) => value !== undefined),
    "Envía al menos un campo (name, email, role o active)",
  );
