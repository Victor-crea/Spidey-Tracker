import axios from "axios";
import { clearSession, getToken } from "@/context/session";

/** URL del backend. En desarrollo: http://localhost:4000/api (se cambia con VITE_API_URL). */
export const API_URL: string = import.meta.env["VITE_API_URL"] ?? "http://localhost:4000/api";

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

// Adjunta el token JWT a cada petición
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si el servidor responde 401 fuera del login/registro, la sesión expiró: volver al login
api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? "";
      if (!url.startsWith("/auth/login") && !url.startsWith("/auth/register")) {
        clearSession();
        if (typeof window !== "undefined" && window.location.pathname !== "/login") {
          window.location.assign("/login");
        }
      }
    }
    return Promise.reject(error);
  },
);

/** Mensaje legible para mostrar al usuario a partir de cualquier error de la API. */
export function errorMessage(error: unknown, fallback = "Ocurrió un error inesperado") {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      { message?: string; details?: { field: string; message: string }[] } | undefined;
    if (data?.details?.length)
      return `${data.message ?? "Datos inválidos"}: ${data.details[0]?.message}`;
    if (data?.message) return data.message;
    if (!error.response) return "No se pudo conectar con el servidor. ¿Está encendido el backend?";
  }
  return fallback;
}
