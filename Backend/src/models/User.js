import mongoose from "mongoose";
import { ROLES } from "./constants.js";
import { applyToJSON } from "./plugins/toJSON.js";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "El nombre es obligatorio"], trim: true, minlength: 3, maxlength: 100 },
    email: {
      type: String,
      required: [true, "El correo es obligatorio"],
      unique: true, // no se permiten correos duplicados
      lowercase: true,
      trim: true,
    },
    // Siempre guardada CIFRADA (bcrypt). select:false evita devolverla por accidente.
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: "Aliado" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

userSchema.virtual("initials").get(function () {
  return this.name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
});

applyToJSON(userSchema);
export const User = mongoose.model("User", userSchema);
