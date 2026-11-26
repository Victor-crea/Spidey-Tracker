import { Zone } from "../models/Zone.js";
import { AppError } from "../utils/AppError.js";

export const zoneService = {
  list: () => Zone.find().sort({ createdAt: 1 }),

  create: ({ name, geometry }, userId) => Zone.create({ name, geometry, createdBy: userId }),

  async remove(id) {
    const zone = await Zone.findByIdAndDelete(id);
    if (!zone) throw new AppError("Zona no encontrada", 404);
    return { id };
  },
};
