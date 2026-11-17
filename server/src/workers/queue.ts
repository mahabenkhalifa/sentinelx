import { Queue } from "bullmq";
import { redis } from "../config/redis.js";

export const ingestQueue = new Queue("ingest", {
  connection: redis,
  defaultJobOptions: {
    removeOnComplete: 1000,
    removeOnFail: 5000,
    attempts: 3,
    backoff: { type: "exponential", delay: 1000 },
  },
});