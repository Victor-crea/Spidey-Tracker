import { api } from "./api";
import { fromApiZone } from "./adapters";
import type { GeoPolygon, Zone } from "@/types";

export const zoneService = {
  list: async () => (await api.get<Zone[]>("/zones")).data.map(fromApiZone),
  /** Guarda la zona como GeoJSON Polygon con vértices [longitud, latitud]. */
  create: async (input: { name: string; geometry: GeoPolygon }) =>
    fromApiZone((await api.post<Zone>("/zones", input)).data),
  remove: async (id: string) => {
    await api.delete(`/zones/${id}`);
    return { id };
  },
};
