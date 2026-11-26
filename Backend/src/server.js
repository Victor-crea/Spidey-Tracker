import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";

try {
  await connectDB();
  app.listen(env.port, () => console.log(`API lista en http://localhost:${env.port}`));
} catch (error) {
  console.error("No se pudo iniciar el servidor:", error.message);
  process.exit(1);
}
