import "./config/loadEnv.js";
import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import { env } from "./config/env.js";
import { connectDb } from "./config/db.js";
import { logger } from "./utils/logger.js";
import { authRouter } from "./routes/auth.routes.js";
import { meRouter } from "./routes/me.routes.js";
import { sourcesRouter } from "./routes/sources.routes.js";
import { alertsRouter } from "./routes/alerts.routes.js"; 
import { ingestRouter } from "./routes/ingest.routes.js";
import { eventsRouter } from "./routes/events.routes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

async function main() {
  await connectDb();

  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger }));

  app.get("/api/health", (_req, res) =>
    res.json({ ok: true, uptime: process.uptime() })
  );

  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/me", meRouter);
  app.use("/api/v1/alerts", alertsRouter);
  app.use("/api/v1/sources", sourcesRouter);
  app.use("/api/v1/ingest", ingestRouter);
  app.use("/api/v1/events", eventsRouter);

  app.use(notFound);
  app.use(errorHandler);

  app.listen(env.PORT, () => {
    logger.info(`API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((e) => {
  logger.error({ err: e }, "Fatal startup error");
  process.exit(1);
});