import type { User } from "@/types";
const KEY = "spidey.session";
/** Sesión simulada. Con el backend real se reemplaza por un JWT / cookie httpOnly. */
export function getSession(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}
export function setSession(user: User) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify(user));
  } catch {
    /* almacenamiento no disponible */
  }
}
export function clearSession() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* almacenamiento no disponible */
  }
}
