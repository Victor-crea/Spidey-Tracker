import { createCatalogService } from "./catalogService";
import type { Villain } from "@/types";
export const villainService = createCatalogService<Villain>("/villains");
