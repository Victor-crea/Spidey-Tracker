import { createCatalogService } from "./catalogService";
import type { Category } from "@/types";
export const categoryService = createCatalogService<Category>("/categories");
