import { simulated } from "./api";
import { villains } from "@/mock/villains";
import type { Villain } from "@/types";
export const villainService = {
  list: () => simulated(villains),
  save: (row: Villain) => simulated(row),
  remove: (id: string) => simulated({ id }),
};
