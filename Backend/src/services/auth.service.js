import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const authService = {
  async register({ name, email, password }) {
    if (await User.exists({ email })) throw new AppError("Ya existe una cuenta con ese correo", 400);
    const hash = await bcrypt.hash(password, 10); // contraseña CIFRADA, nunca en texto plano
    const user = await User.create({ name, email, password: hash });
    return { token: signToken(user), user };
  },

  async login({ email, password }) {
    const user = await User.findOne({ email }).select("+password");
    // Mismo mensaje para correo inexistente o contraseña mala (no revela cuál falló)
    const valid = user && (await bcrypt.compare(password, user.password));
    if (!valid || !user.active) throw new AppError("Correo o contraseña incorrectos", 401);
    return { token: signToken(user), user };
  },
};
