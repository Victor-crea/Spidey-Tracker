import { api } from "./api";
import { fromApiIncident, toApiIncident, type ApiIncident } from "./adapters";
import { incidentSchema, type IncidentInput } from "@/utils/incidents";
import type { Filters, Incident } from "@/types";

/** Los filtros viajan como query params y los resuelve el backend: ?search=&category=&status=... */
export const toQueryParams = (f: Filters) => ({
  search: f.q || undefined,
  category: f.category || undefined,
  priority: f.priority || undefined,
  villain: f.villain || undefined,
  user: f.user || undefined,
  status: f.status || undefined,
  date: f.date || undefined,
});

export const incidentService = {
  list: async (filters: Filters = {}) =>
    (await api.get<ApiIncident[]>("/incidents", { params: toQueryParams(filters) })).data.map(
      fromApiIncident,
    ),
  create: async (input: IncidentInput) =>
    fromApiIncident(
      (await api.post<ApiIncident>("/incidents", toApiIncident(incidentSchema.parse(input)))).data,
    ),
  update: async (row: Incident) =>
    fromApiIncident(
      (await api.put<ApiIncident>(`/incidents/${row.id}`, toApiIncident(incidentSchema.parse(row))))
        .data,
    ),
  remove: async (id: string) => {
    await api.delete(`/incidents/${id}`);
    return { id };
  },
};
