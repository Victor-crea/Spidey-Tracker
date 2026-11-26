import { simulated } from "./api";
import { priorities } from "@/mock/priorities";
import type { Priority } from "@/types";
export const priorityService = {
  list: () => simulated(priorities),
  save: (row: Priority) => simulated(row),
  remove: (id: string) => simulated({ id }),
};
