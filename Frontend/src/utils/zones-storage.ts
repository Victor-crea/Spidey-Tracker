import type { Zone } from "@/types";
const KEY = "spidey.zones";
/**
 * Persistencia local de zonas (solo frontend). Cuando exista el backend,
 * estas funciones se reemplazan por GET/POST/DELETE /api/zones contra MongoDB.
 * Devuelve null si el usuario nunca ha guardado zonas (se usan las de ejemplo).
 */
export function loadZones(): Zone[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed.filter(
      (z): z is Zone =>
        typeof z === "object" &&
        z !== null &&
        typeof (z as Zone).name === "string" &&
        (z as Zone).geometry?.type === "Polygon" &&
        Array.isArray((z as Zone).geometry.coordinates),
    );
  } catch {
    return null;
  }
}
export function saveZones(zones: Zone[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(zones));
  } catch {
    /* almacenamiento no disponible */
  }
}
