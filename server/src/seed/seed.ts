import "../config/loadEnv.js";
import { connectDb } from "../config/db.js";
import { User } from "../models/User.js";
import { Rule } from "../models/Rule.js";
import { logger } from "../utils/logger.js";

async function main() {
  await connectDb();

  const admin = await User.findOne({ email: "admin@sentinelx.local" });
  if (!admin) {
    logger.error("Admin user not found. Register first via /api/v1/auth/register.");
    process.exit(1);
  }

  const rules = [
    {
      userId: admin._id,
      name: "Brute force login",
      description: "5 failed logins from same IP in 60s",
      ruleType: "THRESHOLD",
      enabled: true,
      match: { eventType: "login_failed" },
      threshold: { count: 5, windowSec: 60, groupBy: "sourceIp" },
      alertSeverity: "HIGH",
      alertTitle: "Brute force attempt detected",
    },
    {
      userId: admin._id,
      name: "Port scan",
      description: "20 port_scan events from same IP in 30s",
      ruleType: "THRESHOLD",
      enabled: true,
      match: { eventType: "port_scan" },
      threshold: { count: 20, windowSec: 30, groupBy: "sourceIp" },
      alertSeverity: "MEDIUM",
      alertTitle: "Port scanning activity",
    },
    {
      userId: admin._id,
      name: "Critical event signature",
      description: "Any CRITICAL event",
      ruleType: "SIGNATURE",
      enabled: true,
      match: { eventType: "priv_escalation", minSeverity: "CRITICAL" },
      alertSeverity: "CRITICAL",
      alertTitle: "Privilege escalation detected",
    },
  ];

  for (const rule of rules) {
    const existing = await Rule.findOne({ userId: admin._id, name: rule.name });
    if (existing) {
      logger.info({ name: rule.name }, "Rule already exists — skipping");
      continue;
    }
    await Rule.create(rule);
    logger.info({ name: rule.name }, "Rule created");
  }

  logger.info("Seed complete");
  process.exit(0);
}

main().catch((e) => {
  logger.error({ err: e }, "Seed failed");
  process.exit(1);
});