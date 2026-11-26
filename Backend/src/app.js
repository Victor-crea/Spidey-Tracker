import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import routes from "./routes/index.js";
import { notFound } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/errorHandler.middleware.js";

const app = express();

app.use(cors({ origin: env.clientUrls }));
app.use(express.json({ limit: "200kb" }));

app.get("/", (req, res) => res.json({ status: "ok", message: "Spidey Tracker API. Usa /api/*" }));
app.use("/api", routes);

app.use(notFound); // 404 de rutas
app.use(errorHandler); // manejo centralizado de errores (siempre al final)

export default app;
