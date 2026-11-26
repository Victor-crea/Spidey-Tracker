import { Villain } from "../models/Villain.js";
import { createCatalogService } from "./catalog.factory.js";

export const villainService = createCatalogService({ Model: Villain, usageField: "villain" });
