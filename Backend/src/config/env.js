import "dotenv/config";

// Variables obligatorias: si faltan, el servidor no arranca y dice cuáles son.
const required = ["MONGODB_URI", "JWT_SECRET"];
const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  throw new Error(
    `Faltan variables en el .env: ${missing.join(", ")}. Copia .env.example a .env y llénalo.`,
  );
}

export const env = {
  port: Number(process.env.PORT) || 4000,
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  clientUrls: (process.env.CLIENT_URL || "http://localhost:8080")
    .split(",")
    .map((url) => url.trim())
    .filter(Boolean),
};
