export type Severity = "INFO" | "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
export type AlertStatus = "OPEN" | "ACKNOWLEDGED" | "CLOSED";
export type UserRole = "ADMIN" | "ANALYST" | "VIEWER";

export interface User {
  id: string;
  email: string;
  role: UserRole;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface Source {
  id: string;
  name: string;
  type: "WEBHOOK" | "SIMULATOR" | "AGENT";
  prefix: string;
  lastEventAt: string | null;
  createdAt: string;
}

export interface SecurityEvent {
  id: string;
  eventType: string;
  severity: Severity;
  sourceIp?: string;
  actor?: string;
  occurredAt: string;
  receivedAt: string;
  payload: Record<string, unknown>;
  sourceId: string;
}

export interface EventsPage {
  events: SecurityEvent[];
  nextCursor: string | null;
}

export interface Alert {
  id: string;
  _id?: string; 
  ruleName: string;
  title: string;
  severity: Severity;
  status: AlertStatus;
  count: number;
  lastSeenAt: string;
  createdAt: string;
}