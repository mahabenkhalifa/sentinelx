import { Alert } from "../models/Alert.js";
import { logger } from "../utils/logger.js";

interface AlertInput {
  userId: string;
  ruleId: string;
  ruleName: string;
  title: string;
  severity: string;
  triggerEventId: string;
  relatedEventIds: string[];
  dedupKey: string;
}

export async function createOrBumpAlert(input: AlertInput) {
  try {
    const alert = await Alert.create({
      userId: input.userId,
      ruleId: input.ruleId,
      ruleName: input.ruleName,
      title: input.title,
      severity: input.severity,
      triggerEventId: input.triggerEventId,
      relatedEventIds: input.relatedEventIds,
      dedupKey: input.dedupKey,
      count: 1,
      status: "OPEN",
      lastSeenAt: new Date(),
    });
    logger.info({ alertId: String(alert._id), rule: input.ruleName }, "Alert created");
    return alert;
  } catch (e: any) {
    if (e?.code === 11000) {
      // Duplicate → bump count on existing alert
      const updated = await Alert.findOneAndUpdate(
        { ruleId: input.ruleId, dedupKey: input.dedupKey },
        {
          $inc: { count: 1 },
          $set: { lastSeenAt: new Date() },
          $addToSet: { relatedEventIds: input.triggerEventId },
        },
        { new: true }
      );
      logger.debug(
        { alertId: updated?._id, count: updated?.count, rule: input.ruleName },
        "Alert deduplicated"
      );
      return updated;
    }
    throw e;
  }
}