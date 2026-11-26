import { villainService } from "../services/villain.service.js";
import { buildCatalogRouter } from "./catalog.router.js";

export default buildCatalogRouter(villainService);
