import { api } from "./api";
import { fromApiUser } from "./adapters";
import type { User } from "@/types";

export const userService = {
  list: async () => (await api.get<User[]>("/users")).data.map(fromApiUser),
  /** Cambia nombre, correo, rol o estado (PATCH /users/:id). */
  update: async (id: string, changes: Partial<Pick<User, "name" | "email" | "role" | "active">>) =>
    fromApiUser((await api.patch<User>(`/users/${id}`, changes)).data),
};
