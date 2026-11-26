import { Router } from "express";
import { incidentService } from "../services/incident.service.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate, validateObjectId } from "../middlewares/validate.middleware.js";
import { incidentQuerySchema, incidentSchema } from "../validators/incident.validator.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);

// GET /api/incidents?search=&category=&priority=&villain=&user=&status=&date=
router.get(
  "/",
  validate(incidentQuerySchema, "query"),
  asyncHandler(async (req, res) => res.json(await incidentService.list(req.query))),
);

router.get("/:id", validateObjectId(), asyncHandler(async (req, res) => res.json(await incidentService.getById(req.params.id))));

router.post(
  "/",
  validate(incidentSchema),
  asyncHandler(async (req, res) => res.status(201).json(await incidentService.create(req.body, req.user.id))),
);

router.put(
  "/:id",
  validateObjectId(),
  validate(incidentSchema),
  asyncHandler(async (req, res) => res.json(await incidentService.update(req.params.id, req.body, req.user.id))),
);

router.delete("/:id", validateObjectId(), asyncHandler(async (req, res) => res.json(await incidentService.remove(req.params.id))));

export default router;
