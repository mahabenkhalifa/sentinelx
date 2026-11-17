import { Event } from "../models/Event.js";
import { Rule } from "../models/Rule.js";
import { matchesSignature } from "./signature.js";
import { addAndCount } from "./threshold.js";
import { buildDedupKey } from "./dedup.js";
import { createOrBumpAlert } from "./alert.service.js";
import { logger } from "../utils/logger.js";

type Severity = "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
type RuleType = "SIGNATURE" | "THRESHOLD";
type GroupBy = "sourceIp" | "actor" | "sourceId";

interface EvalEvent {
  _id: string;
  userId: string;
  eventType: string;
  severity: Severity;
  sourceIp?: string;
  actor?: string;
  sourceId: string;
}

interface EvalRule {
  _id: string;
  ruleType: RuleType;
  name: string;
  alertTitle: string;
  alertSeverity: Severity;
  match: {
    eventType: string;
    sourceIp?: string;
    minSeverity?: Severity;
  };
  threshold?: {
    count?: number;
    windowSec?: number;
    groupBy?: GroupBy;
  };
}

function pickGroupValue(event: EvalEvent, groupBy: GroupBy): string {
  switch (groupBy) {
    case "sourceIp":
      return event.sourceIp ?? "unknown";
    case "actor":
      return event.actor ?? "unknown";
    case "sourceId":
      return event.sourceId ?? "unknown";
  }
}

export async function evaluateEvent(eventId: string) {
  const eventRaw = await Event.findById(eventId).lean();
  if (!eventRaw) {
    logger.warn({ eventId }, "Event not found for detection");
    return;
  }

  const event = eventRaw as unknown as EvalEvent;

  const rulesRaw = await Rule.find({
    userId: event.userId,
    enabled: true,
    "match.eventType": event.eventType,
  }).lean();

  if (rulesRaw.length === 0) return;

  const rules = rulesRaw as unknown as EvalRule[];

  for (const rule of rules) {
    try {
      if (rule.ruleType === "SIGNATURE") {
        if (matchesSignature(event, rule)) {
          const dedupKey = buildDedupKey({
            ruleId: String(rule._id),
            groupValue: event.sourceIp ?? String(event._id),
            windowSec: 300,
          });
          await createOrBumpAlert({
            userId: String(event.userId),
            ruleId: String(rule._id),
            ruleName: rule.name,
            title: rule.alertTitle,
            severity: rule.alertSeverity,
            triggerEventId: String(event._id),
            relatedEventIds: [String(event._id)],
            dedupKey,
          });
        }
      } else if (rule.ruleType === "THRESHOLD") {
        if (!rule.threshold?.count || !rule.threshold?.windowSec) continue;
        if (!matchesSignature(event, rule)) continue;

        const groupBy = rule.threshold.groupBy ?? "sourceIp";
        const groupValue = pickGroupValue(event, groupBy);

        const key = `detect:threshold:${rule._id}:${groupValue}`;
        const member = `${event._id}-${Date.now()}`;
        const count = await addAndCount({
          key,
          windowSec: rule.threshold.windowSec,
          member,
        });

        if (count >= rule.threshold.count) {
          const dedupKey = buildDedupKey({
            ruleId: String(rule._id),
            groupValue,
            windowSec: rule.threshold.windowSec,
          });
          await createOrBumpAlert({
            userId: String(event.userId),
            ruleId: String(rule._id),
            ruleName: rule.name,
            title: rule.alertTitle,
            severity: rule.alertSeverity,
            triggerEventId: String(event._id),
            relatedEventIds: [String(event._id)],
            dedupKey,
          });
        }
      }
    } catch (e) {
      logger.error(
        { err: e, ruleId: String(rule._id), eventId },
        "Rule evaluation failed"
      );
    }
  }
}