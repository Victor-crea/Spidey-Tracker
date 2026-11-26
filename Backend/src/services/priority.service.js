import { Priority } from "../models/Priority.js";
import { createCatalogService } from "./catalog.factory.js";

export const priorityService = createCatalogService({ Model: Priority, usageField: "priority" });
