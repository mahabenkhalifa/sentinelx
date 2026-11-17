import "../config/loadEnv.js";
import { connectDb } from "../config/db.js";
import { User } from "../models/User.js";
import { Source } from "../models/Source.js";
import { Event } from "../models/Event.js";
import { ingestQueue } from "../workers/queue.js";
import { logger } from "../utils/logger.js";

async function main() {
  await connectDb();

  const admin = await User.findOne({ email: "admin@sentinelx.local" });
  if (!admin) {
    logger.error("Admin user not found.");
    process.exit(1);
  }

  let source = await Source.findOne({ userId: admin._id });
  if (!source) {
    source = await Source.create({
      userId: admin._id,
      name: "Simulated Attack",
      type: "SIMULATOR",
      apiKeyHash: "dummy-hash-" + Date.now(),
      apiKeyPrefix: "sx_live_sim",
    });
  }

  logger.info("Starting comprehensive simulation...");

  const now = new Date();
  const eventsToInsert = [];

  // 1. Normal Traffic (Login Success)
  for (let i = 0; i < 5; i++) {
    eventsToInsert.push({
      sourceId: source._id, userId: admin._id,
      eventType: "login_success", severity: "INFO", sourceIp: "192.168.1.50", actor: "jdoe",
      occurredAt: new Date(now.getTime() - i * 10000), payload: { browser: "Chrome" }
    });
  }

  // 2. Brute Force Attack (6 failed logins from one IP)
  for (let i = 0; i < 6; i++) {
    eventsToInsert.push({
      sourceId: source._id, userId: admin._id,
      eventType: "login_failed", severity: "MEDIUM", sourceIp: "10.0.0.99", actor: "root",
      occurredAt: new Date(now.getTime() - i * 2000), payload: { reason: "invalid_password" }
    });
  }

  // 3. Port Scan Attack (25 port_scan events)
  for (let i = 0; i < 25; i++) {
    eventsToInsert.push({
      sourceId: source._id, userId: admin._id,
      eventType: "port_scan", severity: "LOW", sourceIp: "172.16.0.5", actor: "unknown",
      occurredAt: new Date(now.getTime() - i * 1000), payload: { port: 20 + i }
    });
  }

  // 4. Critical Privilege Escalation (Triggers the CRITICAL signature rule)
  eventsToInsert.push({
    sourceId: source._id, userId: admin._id,
    eventType: "priv_escalation", severity: "CRITICAL", sourceIp: "10.0.0.99", actor: "www-data",
    occurredAt: now, payload: { target_user: "root", command: "sudo su" }
  });

  // Insert and queue
  const inserted = await Event.insertMany(eventsToInsert);
  logger.info(`✅ Inserted ${inserted.length} diverse events into database.`);

  await ingestQueue.addBulk(
    inserted.map((ev) => ({ name: "event", data: { eventId: String(ev._id) } }))
  );
  
  logger.info("🔥 Pushed events to detection queue.");
  setTimeout(() => process.exit(0), 3000);
}

main().catch((e) => {
  logger.error({ err: e }, "Simulator failed");
  process.exit(1);
});