import { queryOptions } from "@tanstack/react-query";
import { incidents } from "@/mock/incidents";
import { categories } from "@/mock/categories";
import { priorities } from "@/mock/priorities";
import { villains } from "@/mock/villains";
import { users } from "@/mock/users";
import { zones } from "@/mock/zones";
import type { Store } from "@/types";
import { simulated } from "./api";
export const initialStore: Store = { incidents, categories, priorities, villains, users, zones };
export const storeOptions = queryOptions({
  queryKey: ["geotracker"],
  queryFn: () => simulated(initialStore),
  staleTime: Infinity,
});
