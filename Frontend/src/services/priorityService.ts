import { createCatalogService } from "./catalogService";
import type { Priority } from "@/types";
export const priorityService = createCatalogService<Priority>("/priorities");
