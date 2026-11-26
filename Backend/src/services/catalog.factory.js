import { Incident } from "../models/Incident.js";
import { AppError } from "../utils/AppError.js";

/**
 * Categorías, prioridades y villanos tienen el mismo CRUD, así que comparten esta fábrica.
 * `usageField` es el campo de Incident que referencia al catálogo; sirve para impedir
 * eliminar registros que todavía están en uso (integridad de la relación).
 */
export function createCatalogService({ Model, usageField }) {
  return {
    list: () => Model.find().sort({ name: 1 }).collation({ locale: "es" }),

    async getById(id) {
      const doc = await Model.findById(id);
      if (!doc) throw new AppError("Registro no encontrado", 404);
      return doc;
    },

    create: (data) => Model.create(data),

    async update(id, data) {
      const doc = await Model.findByIdAndUpdate(id, data, { new: true, runValidators: true });
      if (!doc) throw new AppError("Registro no encontrado", 404);
      return doc;
    },

    async remove(id) {
      if (await Incident.exists({ [usageField]: id })) {
        throw new AppError("Este registro tiene alertas asociadas. Reasígnalas antes de eliminarlo.", 400);
      }
      const doc = await Model.findByIdAndDelete(id);
      if (!doc) throw new AppError("Registro no encontrado", 404);
      return { id };
    },
  };
}
