import { simulated } from "./api";
import { users } from "@/mock/users";
import type { User } from "@/types";
export const userService = { list: () => simulated(users), save: (row: User) => simulated(row) };
