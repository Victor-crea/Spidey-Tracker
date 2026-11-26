import { priorityService } from "../services/priority.service.js";
import { buildCatalogRouter } from "./catalog.router.js";

export default buildCatalogRouter(priorityService);
