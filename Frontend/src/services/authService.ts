import { z } from "zod";
import { simulated } from "./api";
import { users } from "@/mock/users";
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
export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}
/**
 * Cuentas simuladas SOLO para la demo del frontend.
 * Con el backend, la contraseña se guarda cifrada (bcrypt) en MongoDB y nunca viaja ni se guarda en texto plano.
 */
export const DEMO_PASSWORD = "Telarana2026";
const accounts = new Map<string, { password: string; user: User }>(
  users.map((u) => [u.email.toLowerCase(), { password: DEMO_PASSWORD, user: u }]),
);
export const authService = {
  signIn: async (input: z.infer<typeof loginSchema>) => {
    const v = loginSchema.parse(input);
    const account = accounts.get(v.email.toLowerCase());
    if (!account || account.password !== v.password || !account.user.active)
      throw new AuthError("Correo o contraseña incorrectos", 401);
    setSession(account.user);
    return simulated(account.user);
  },
  signUp: async (input: z.infer<typeof registerSchema>) => {
    const v = registerSchema.parse(input);
    if (accounts.has(v.email.toLowerCase()))
      throw new AuthError("Ya existe una cuenta con ese correo", 400);
    const user: User = {
      id: crypto.randomUUID(),
      name: v.name,
      email: v.email,
      role: "Aliado",
      initials: v.name
        .split(/\s+/)
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      active: true,
    };
    accounts.set(v.email.toLowerCase(), { password: v.password, user });
    setSession(user);
    return simulated(user);
  },
  signOut: () => {
    clearSession();
    return simulated(true);
  },
};
