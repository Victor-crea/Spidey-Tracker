import mongoose from "mongoose";
import { applyToJSON } from "./plugins/toJSON.js";
import { validatePolygonCoordinates } from "../utils/geojson.js";

const { Schema } = mongoose;

const zoneSchema = new Schema(
  {
    name: { type: String, required: [true, "El nombre de la zona es obligatorio"], trim: true, minlength: 2, maxlength: 60 },
    // Zona dibujada en el mapa: GeoJSON Polygon, vértices [longitud, latitud], anillo cerrado
    geometry: {
      type: { type: String, enum: ["Polygon"], required: true, default: "Polygon" },
      coordinates: {
        type: [[[Number]]],
        required: true,
        validate: {
          validator: (value) => validatePolygonCoordinates(value) === null,
          message: "Polígono inválido: debe estar cerrado y en formato [longitud, latitud]",
        },
      },
    },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true },
);

zoneSchema.index({ geometry: "2dsphere" });

applyToJSON(zoneSchema);
export const Zone = mongoose.model("Zone", zoneSchema);
