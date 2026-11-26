import { Router } from "express";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate, validateObjectId } from "../middlewares/validate.middleware.js";
import { catalogSchema } from "../validators/catalog.validator.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/** Router CRUD reutilizable para un servicio de catálogo (categorías, prioridades, villanos). */
export function buildCatalogRouter(service) {
  const router = Router();
  router.use(requireAuth);

  router.get("/", asyncHandler(async (req, res) => res.json(await service.list())));
  router.get("/:id", validateObjectId(), asyncHandler(async (req, res) => res.json(await service.getById(req.params.id))));
  router.post("/", validate(catalogSchema), asyncHandler(async (req, res) => res.status(201).json(await service.create(req.body))));
  router.put(
    "/:id",
    validateObjectId(),
    validate(catalogSchema),
    asyncHandler(async (req, res) => res.json(await service.update(req.params.id, req.body))),
  );
  router.delete("/:id", validateObjectId(), asyncHandler(async (req, res) => res.json(await service.remove(req.params.id))));

  return router;
}
