import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const userService = {
  list: () => User.find().sort({ name: 1 }),

  async update(id, changes) {
    const user = await User.findByIdAndUpdate(id, changes, { new: true, runValidators: true });
    if (!user) throw new AppError("Usuario no encontrado", 404);
    return user;
  },
};
