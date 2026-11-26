import { Router } from "express";
import { userService } from "../services/user.service.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { validate, validateObjectId } from "../middlewares/validate.middleware.js";
import { updateUserSchema } from "../validators/auth.validator.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const router = Router();
router.use(requireAuth);

router.get("/", asyncHandler(async (req, res) => res.json(await userService.list())));
router.patch(
  "/:id",
  validateObjectId(),
  validate(updateUserSchema),
  asyncHandler(async (req, res) => res.json(await userService.update(req.params.id, req.body))),
);

export default router;
