import { Category } from "../models/Category.js";
import { Incident } from "../models/Incident.js";
import { Priority } from "../models/Priority.js";
import { User } from "../models/User.js";
import { Villain } from "../models/Villain.js";
import { AppError } from "../utils/AppError.js";

// populate: reemplaza cada ObjectId por el documento relacionado (la tabla muestra nombres, no ids)
const POPULATE = [
  { path: "category", select: "name description color" },
  { path: "priority", select: "name description color" },
  { path: "villain", select: "name description color" },
  { path: "user", select: "name email role" },
];

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const toDate = (day) => new Date(`${day}T12:00:00.000Z`);

/** Traduce los query params (?search=&category=...) a un filtro de MongoDB. */
function buildFilter(query) {
  const filter = {};
  if (query.search) filter.name = { $regex: escapeRegex(query.search), $options: "i" }; // parcial, sin importar mayúsculas
  for (const key of ["category", "priority", "villain", "user", "status"]) {
    if (query[key]) filter[key] = query[key];
  }
  if (query.date) {
    const start = new Date(`${query.date}T00:00:00.000Z`);
    filter.date = { $gte: start, $lt: new Date(start.getTime() + 24 * 60 * 60 * 1000) };
  }
  return filter;
}

async function ensureReferences({ category, priority, villain, user }) {
  const checks = [
    [Category, category, "La categoría no existe"],
    [Priority, priority, "La prioridad no existe"],
    [Villain, villain, "El villano no existe"],
    [User, user, "El usuario no existe"],
  ];
  for (const [Model, id, message] of checks) {
    if (id && !(await Model.exists({ _id: id }))) throw new AppError(message, 400);
  }
}

export const incidentService = {
  list: (query) => Incident.find(buildFilter(query)).sort({ date: -1, createdAt: -1 }).populate(POPULATE),

  async getById(id) {
    const incident = await Incident.findById(id).populate(POPULATE);
    if (!incident) throw new AppError("Alerta no encontrada", 404);
    return incident;
  },

  async create(data, currentUserId) {
    const user = data.user || currentUserId;
    await ensureReferences({ ...data, user });
    const incident = await Incident.create({ ...data, user, date: toDate(data.date) });
    return incident.populate(POPULATE);
  },

  async update(id, data, currentUserId) {
    const incident = await Incident.findById(id);
    if (!incident) throw new AppError("Alerta no encontrada", 404);
    const user = data.user || incident.user.toString() || currentUserId;
    await ensureReferences({ ...data, user });
    incident.set({ ...data, user, date: toDate(data.date) });
    await incident.save();
    return incident.populate(POPULATE);
  },

  async remove(id) {
    const incident = await Incident.findByIdAndDelete(id);
    if (!incident) throw new AppError("Alerta no encontrada", 404);
    return { id };
  },
};
