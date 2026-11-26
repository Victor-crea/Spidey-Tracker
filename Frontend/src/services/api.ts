import axios from "axios";
// Future REST adapter: no network request is made by the mock services.
export const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});
export const simulated = async <T>(value: T): Promise<T> => {
  await new Promise((resolve) => setTimeout(resolve, 180));
  return structuredClone(value);
};
