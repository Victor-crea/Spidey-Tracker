import { Category } from "../models/Category.js";
import { createCatalogService } from "./catalog.factory.js";

export const categoryService = createCatalogService({ Model: Category, usageField: "category" });
