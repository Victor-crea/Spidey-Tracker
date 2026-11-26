import mongoose from "mongoose";
import { COLORS, NAME_COLLATION } from "./constants.js";
import { applyToJSON } from "./plugins/toJSON.js";

const schema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "El nombre es obligatorio"], trim: true, minlength: 2, maxlength: 60 },
    description: { type: String, required: [true, "La descripción es obligatoria"], trim: true, minlength: 3, maxlength: 250 },
    color: { type: String, enum: COLORS, default: "cyan" },
  },
  { timestamps: true },
);
schema.index({ name: 1 }, { unique: true, collation: NAME_COLLATION });

applyToJSON(schema);
export const Priority = mongoose.model("Priority", schema);
