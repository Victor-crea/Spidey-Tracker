export type Status = "Detectada" | "En persecución" | "Neutralizada";
export interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
}
export interface Priority {
  id: string;
  name: string;
  description: string;
  color: string;
}
/** Villano (tercer CRUD). Las alertas lo referencian por id (equivale a ObjectId + populate). */
export interface Villain {
  id: string;
  name: string;
  description: string;
  color: string;
}
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  initials: string;
  active: boolean;
}
/** Alerta arácnida (antes "incidente"). lat/lng se convierten a GeoJSON Point [lng, lat] en utils/geojson.ts */
export interface Incident {
  id: string;
  name: string;
  description: string;
  category: string;
  priority: string;
  villain: string;
  status: Status;
  user: string;
  date: string;
  lat: number;
  lng: number;
}
export interface GeoPolygon {
  type: "Polygon";
  /** Anillo exterior cerrado, siempre en orden [longitud, latitud] */
  coordinates: [number, number][][];
}
export interface Zone {
  id: string;
  name: string;
  geometry: GeoPolygon;
}
export interface Filters {
  q?: string | undefined;
  category?: string | undefined;
  status?: string | undefined;
  priority?: string | undefined;
  villain?: string | undefined;
  user?: string | undefined;
  date?: string | undefined;
  page?: number | undefined;
}
export interface Store {
  incidents: Incident[];
  categories: Category[];
  priorities: Priority[];
  villains: Villain[];
  users: User[];
  zones: Zone[];
}
