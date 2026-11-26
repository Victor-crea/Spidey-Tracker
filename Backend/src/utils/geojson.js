// Reglas GeoJSON del proyecto: SIEMPRE [longitud, latitud].

export const isValidLng = (n) => Number.isFinite(n) && n >= -180 && n <= 180;
export const isValidLat = (n) => Number.isFinite(n) && n >= -90 && n <= 90;

/** Una posición válida es [lng, lat] con rangos correctos. */
export function isValidPosition(position) {
  return (
    Array.isArray(position) &&
    position.length === 2 &&
    isValidLng(position[0]) &&
    isValidLat(position[1])
  );
}

export function isClosedRing(ring) {
  if (!Array.isArray(ring) || ring.length < 4) return false;
  const first = ring[0];
  const last = ring[ring.length - 1];
  return first[0] === last[0] && first[1] === last[1];
}

/**
 * Valida las coordenadas de un Polygon: al menos un anillo, cada anillo cerrado
 * (primer punto = último), con mínimo 4 posiciones y todas en [lng, lat].
 * Devuelve un texto con el error o null si todo está bien.
 */
export function validatePolygonCoordinates(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length === 0)
    return "El polígono necesita un anillo de vértices";
  for (const ring of coordinates) {
    if (!Array.isArray(ring) || ring.length < 4)
      return "El polígono necesita al menos 3 vértices distintos";
    if (!ring.every(isValidPosition))
      return "Todos los vértices deben ser [longitud, latitud] válidos";
    if (!isClosedRing(ring))
      return "El polígono debe cerrarse: el primer y el último punto deben ser iguales";
  }
  return null;
}
