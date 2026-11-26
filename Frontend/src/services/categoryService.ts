import { simulated } from "./api";
import { categories } from "@/mock/categories";
import type { Category } from "@/types";
export const categoryService = {
  list: () => simulated(categories),
  save: (row: Category) => simulated(row),
  remove: (id: string) => simulated({ id }),
};
