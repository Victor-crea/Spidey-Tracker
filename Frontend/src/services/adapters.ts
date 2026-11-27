import type { Category, Incident, Priority, User, Villain, Zone } from "@/types";
import type { IncidentInput } from "@/utils/incidents";
import { toGeoJSONPoint } from "@/utils/geojson";

/** Con populate el backend devuelve objetos; sin populate, ids. El frontend trabaja con ids. */
type Ref = string | { id: string } | null | undefined;
const refId = (ref: Ref) => (typeof ref === "string" ? ref : (ref?.id ?? ""));

export interface ApiIncident {
  id: string;
  name: string;
  description: string;
  status: Incident["status"];
  date: string;
  location: { type: "Point"; coordinates: [number, number] }; // [longitud, latitud]
  category: Ref;
  priority: Ref;
  villain: Ref;
  user: Ref;
}

export const fromApiIncident = (a: ApiIncident): Incident => ({
  id: a.id,
  name: a.name,
  description: a.description,
  category: refId(a.category),
  priority: refId(a.priority),
  villain: refId(a.villain),
  status: a.status,
  user: refId(a.user),
  date: a.date,
  lat: a.location.coordinates[1],
  lng: a.location.coordinates[0],
});

/** lat/lng del formulario -> GeoJSON Point [longitud, latitud] para MongoDB */
export const toApiIncident = (i: IncidentInput) => ({
  name: i.name,
  description: i.description,
  category: i.category,
  priority: i.priority,
  villain: i.villain || null,
  status: i.status,
  user: i.user,
  date: i.date,
  location: toGeoJSONPoint(i),
});

type ApiCatalog = Category | Priority | Villain;
export const fromApiCatalog = <T extends ApiCatalog>(a: T): T =>
  ({ id: a.id, name: a.name, description: a.description, color: a.color }) as T;

export const fromApiUser = (a: User): User => ({
  id: a.id,
  name: a.name,
  email: a.email,
  role: a.role,
  initials: a.initials,
  active: a.active,
});

export const fromApiZone = (a: Zone): Zone => ({ id: a.id, name: a.name, geometry: a.geometry });
