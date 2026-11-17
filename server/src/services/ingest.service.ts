import { Event } from "../models/Event.js";
import { Source } from "../models/Source.js";
import { ingestQueue } from "../workers/queue.js";

interface IngestInput {
  sourceId: string;
  userId: string;
  eventType: string;
  severity: string;
  sourceIp?: string;
  actor?: string;
  occurredAt?: string;
  payload?: Record<string, unknown>;
}

export async function ingestEvent(input: IngestInput) {
  const event = await Event.create({
    sourceId: input.sourceId,
    userId: input.userId,
    eventType: input.eventType,
    severity: input.severity,
    sourceIp: input.sourceIp,
    actor: input.actor,
    occurredAt: input.occurredAt ? new Date(input.occurredAt) : new Date(),
    payload: input.payload ?? {},
  });

  await Source.updateOne({ _id: input.sourceId }, { $set: { lastEventAt: new Date() } });

  // Push to detection queue (worker will process)
  await ingestQueue.add("event", { eventId: String(event._id) });

  return { eventId: String(event._id) };
}

export async function ingestBatch(
  sourceId: string,
  userId: string,
  events: Array<Omit<IngestInput, "sourceId" | "userId">>
) {
  const docs = events.map((e) => ({
    sourceId,
    userId,
    eventType: e.eventType,
    severity: e.severity,
    sourceIp: e.sourceIp,
    actor: e.actor,
    occurredAt: e.occurredAt ? new Date(e.occurredAt) : new Date(),
    payload: e.payload ?? {},
  }));

  const inserted = await Event.insertMany(docs);

  await Source.updateOne({ _id: sourceId }, { $set: { lastEventAt: new Date() } });

  await ingestQueue.addBulk(
    inserted.map((ev) => ({
      name: "event",
      data: { eventId: String(ev._id) },
    }))
  );

  return { count: inserted.length, eventIds: inserted.map((ev) => String(ev._id)) };
}

export async function listEvents(
  userId: string,
  query: {
    sourceId?: string;
    severity?: string;
    eventType?: string;
    from?: string;
    to?: string;
    limit: number;
    cursor?: string;
  }
) {
  const filter: any = { userId };

  if (query.sourceId) filter.sourceId = query.sourceId;
  if (query.severity) filter.severity = query.severity;
  if (query.eventType) filter.eventType = query.eventType;

  if (query.from || query.to) {
    filter.occurredAt = {};
    if (query.from) filter.occurredAt.$gte = new Date(query.from);
    if (query.to) filter.occurredAt.$lte = new Date(query.to);
  }

  if (query.cursor) {
    filter._id = { $lt: query.cursor };
  }

  const events = await Event.find(filter)
    .sort({ _id: -1 })
    .limit(query.limit + 1)
    .lean();

  const hasMore = events.length > query.limit;
  const page = hasMore ? events.slice(0, query.limit) : events;
  const nextCursor = hasMore ? String(page[page.length - 1]._id) : null;

  return {
    events: page.map((e: any) => ({
      id: e._id,
      eventType: e.eventType,
      severity: e.severity,
      sourceIp: e.sourceIp,
      actor: e.actor,
      occurredAt: e.occurredAt,
      receivedAt: e.receivedAt,
      payload: e.payload,
      sourceId: e.sourceId,
    })),
    nextCursor,
  };
}