import { Worker } from "bullmq";
import { redis } from "../config/redis.js";
import { evaluateEvent } from "../detection/engine.js";
import { logger } from "../utils/logger.js";

export function startDetectionWorker() {
  const worker = new Worker(
    "ingest",
    async (job) => {
      if (job.name !== "event") return;
      const { eventId } = job.data as { eventId: string };
      await evaluateEvent(eventId);
    },
    {
      connection: redis,
      concurrency: 5,
    }
  );

  worker.on("completed", (job) => {
    logger.debug({ jobId: job.id }, "Detection job completed");
  });

  worker.on("failed", (job, err) => {
    logger.error({ jobId: job?.id, err }, "Detection job failed");
  });

  logger.info("Detection worker started");
  return worker;
}