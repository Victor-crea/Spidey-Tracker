import type { GeoPolygon, Incident, Zone } from "@/types";
/** GeoJSON Point: SIEMPRE [longitud, latitud]. Así lo guardará MongoDB (índice 2dsphere). */
export function toGeoJSONPoint(i: Pick<Incident, "lat" | "lng">) {
  return { type: "Point" as const, coordinates: [i.lng, i.lat] as [number, number] };
}
/** Convierte los vértices de Leaflet (lat, lng) a un Polygon GeoJSON cerrado [lng, lat]. */
export function latLngsToPolygon(points: { lat: number; lng: number }[]): GeoPolygon {
  const ring = points.map((p) => [p.lng, p.lat] as [number, number]);
  const first = ring[0];
  const last = ring[ring.length - 1];
  if (first && last && (first[0] !== last[0] || first[1] !== last[1])) ring.push([...first]);
  return { type: "Polygon", coordinates: [ring] };
}
/** Vértices en formato Leaflet [lat, lng] (sin repetir el punto de cierre). */
export function polygonToLatLngs(zone: Zone): [number, number][] {
  const ring = zone.geometry.coordinates[0] ?? [];
  return ring.slice(0, -1).map(([lng, lat]) => [lat, lng] as [number, number]);
}
