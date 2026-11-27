import type { User } from "@/types";
const KEY = "spidey.session";
type Stored = { token: string; user: User };
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

function read(): Stored | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}
/** Usuario con sesión iniciada (null si no hay sesión). */
export function getSession(): User | null {
  return read()?.user ?? null;
}
/** JWT que se manda al backend en cada petición. */
export function getToken(): string | null {
  return read()?.token ?? null;
}
export function setSession(user: User, token?: string) {
  const current = read();
  const finalToken = token ?? current?.token;
  if (!finalToken) return;
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ token: finalToken, user }));
  } catch {
    /* almacenamiento no disponible */
  }
  notify();
}
export function clearSession() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* almacenamiento no disponible */
  }
  notify();
}
/** Para useSyncExternalStore: avisa cuando se inicia o se cierra la sesión. */
export function subscribeSession(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
