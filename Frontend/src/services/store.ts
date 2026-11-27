import { queryOptions } from "@tanstack/react-query";
import type { Store } from "@/types";
import { incidentService } from "./incidentService";
import { categoryService } from "./categoryService";
import { priorityService } from "./priorityService";
import { villainService } from "./villainService";
import { userService } from "./userService";
import { zoneService } from "./zoneService";

export const emptyStore: Store = {
  incidents: [],
  categories: [],
  priorities: [],
  villains: [],
  users: [],
  zones: [],
};

/** Carga todo desde la API (MongoDB) en paralelo. Solo se ejecuta con sesión iniciada. */
export const storeOptions = queryOptions({
  queryKey: ["geotracker"],
  queryFn: async (): Promise<Store> => {
    const [incidents, categories, priorities, villains, users, zones] = await Promise.all([
      incidentService.list(),
      categoryService.list(),
      priorityService.list(),
      villainService.list(),
      userService.list(),
      zoneService.list(),
    ]);
    return { incidents, categories, priorities, villains, users, zones };
  },
  staleTime: 60_000,
});
