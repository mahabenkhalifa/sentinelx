import "../config/loadEnv.js";
import { connectDb } from "../config/db.js";
import { logger } from "../utils/logger.js";
import { startDetectionWorker } from "./detection.worker.js";

async function main() {
  await connectDb();
  startDetectionWorker();
  logger.info("Worker process ready");
}

main().catch((e) => {
  logger.error({ err: e }, "Worker startup failed");
  process.exit(1);
});