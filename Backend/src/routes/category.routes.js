import { categoryService } from "../services/category.service.js";
import { buildCatalogRouter } from "./catalog.router.js";

export default buildCatalogRouter(categoryService);
