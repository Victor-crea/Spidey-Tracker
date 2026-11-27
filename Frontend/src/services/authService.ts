import { z } from "zod";
import { api } from "./api";
import { fromApiUser } from "./adapters";
import { clearSession, setSession } from "@/context/session";
import type { User } from "@/types";

export const loginSchema = z.object({
  email: z.string().trim().email("Ingresa un correo válido"),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});
export const registerSchema = loginSchema
  .extend({
    name: z.string().trim().min(3, "Ingresa tu nombre completo").max(100),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Las contraseñas no coinciden",
    path: ["confirm"],
  });

/** Usuario de prueba creado por `npm run seed` en el backend. */
export const DEMO_EMAIL = "peter@dailybugle.demo";
export const DEMO_PASSWORD = "Telarana2026";

interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  signIn: async (input: z.infer<typeof loginSchema>) => {
    const { email, password } = loginSchema.parse(input);
    const { data } = await api.post<AuthResponse>("/auth/login", { email, password });
    const user = fromApiUser(data.user);
    setSession(user, data.token);
    return user;
  },
  signUp: async (input: z.infer<typeof registerSchema>) => {
    const { name, email, password } = registerSchema.parse(input);
    const { data } = await api.post<AuthResponse>("/auth/register", { name, email, password });
    const user = fromApiUser(data.user);
    setSession(user, data.token);
    return user;
  },
  signOut: async () => {
    clearSession();
    return true;
  },
};
