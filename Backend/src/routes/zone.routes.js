import { Router } from "express";
import { zoneService } from "../services/zone.service.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate, validateObjectId } from "../middlewares/validate.middleware.js";
import { zoneSchema } from "../validators/zone.validator.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);

router.get("/", asyncHandler(async (req, res) => res.json(await zoneService.list())));
router.post(
  "/",
  validate(zoneSchema),
  asyncHandler(async (req, res) => res.status(201).json(await zoneService.create(req.body, req.user.id))),
);
router.delete("/:id", validateObjectId(), asyncHandler(async (req, res) => res.json(await zoneService.remove(req.params.id))));

export default router;
