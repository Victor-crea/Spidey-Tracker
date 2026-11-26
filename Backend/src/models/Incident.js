import mongoose from "mongoose";
import { STATUSES } from "./constants.js";
import { applyToJSON } from "./plugins/toJSON.js";
import { isValidPosition } from "../utils/geojson.js";

const { Schema } = mongoose;

const incidentSchema = new Schema(
  {
    name: { type: String, required: [true, "El nombre es obligatorio"], trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, required: [true, "La descripción es obligatoria"], trim: true, minlength: 10, maxlength: 1000 },
    status: { type: String, enum: STATUSES, default: "Detectada" },
    date: { type: Date, required: true },
    // Ubicación exacta: GeoJSON Point con coordenadas [longitud, latitud]
    location: {
      type: { type: String, enum: ["Point"], required: true, default: "Point" },
      coordinates: {
        type: [Number],
        required: true,
        validate: { validator: isValidPosition, message: "Las coordenadas deben ser [longitud, latitud] válidas" },
      },
    },
    // Relaciones por referencia (ObjectId + populate)
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    priority: { type: Schema.Types.ObjectId, ref: "Priority", required: true },
    villain: { type: Schema.Types.ObjectId, ref: "Villain", default: null },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true }, // usuario que la registró
  },
  { timestamps: true },
);

incidentSchema.index({ location: "2dsphere" });

applyToJSON(incidentSchema, (ret) => {
  // El frontend maneja la fecha como "YYYY-MM-DD"
  if (ret.date) ret.date = new Date(ret.date).toISOString().slice(0, 10);
});
export const Incident = mongoose.model("Incident", incidentSchema);
