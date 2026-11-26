import { simulated } from "./api";
import { incidents } from "@/mock/incidents";
import { incidentSchema, type IncidentInput } from "@/utils/incidents";
import type { Incident } from "@/types";
export const incidentService = {
  list: () => simulated(incidents),
  create: (input: IncidentInput) =>
    simulated({
      ...incidentSchema.parse(input),
      id: `INC-${crypto.randomUUID().slice(0, 6).toUpperCase()}`,
    }),
  update: (row: Incident) => simulated({ ...incidentSchema.parse(row), id: row.id }),
  remove: (id: string) => simulated({ id }),
};
