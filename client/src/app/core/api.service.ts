import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import type { Alert, EventsPage, Source, Severity } from "./models";

@Injectable({ providedIn: "root" })
export class ApiService {
  private http = inject(HttpClient);

  listEvents(params: {
    severity?: Severity;
    eventType?: string;
    sourceId?: string;
    limit?: number;
    cursor?: string;
  } = {}) {
    let p = new HttpParams();
    if (params.severity) p = p.set("severity", params.severity);
    if (params.eventType) p = p.set("eventType", params.eventType);
    if (params.sourceId) p = p.set("sourceId", params.sourceId);
    if (params.limit) p = p.set("limit", String(params.limit));
    if (params.cursor) p = p.set("cursor", params.cursor);
    return this.http.get<EventsPage>("/api/v1/events", { params: p });
  }

  listAlerts(params: { status?: string; severity?: Severity; limit?: number } = {}) {
    let p = new HttpParams();
    if (params.status) p = p.set("status", params.status);
    if (params.severity) p = p.set("severity", params.severity);
    if (params.limit) p = p.set("limit", String(params.limit));
    return this.http.get<{ alerts: Alert[] }>("/api/v1/alerts", { params: p });
  }

  listSources() {
    return this.http.get<{ sources: Source[] }>("/api/v1/sources");
  }

  createSource(body: { name: string; type: "WEBHOOK" | "SIMULATOR" | "AGENT" }) {
    return this.http.post<{ source: Source; apiKey: string }>("/api/v1/sources", body);
  }

  revokeSource(id: string) {
    return this.http.delete(`/api/v1/sources/${id}`);
  }

    updateAlertStatus(id: string, status: "OPEN" | "ACKNOWLEDGED" | "CLOSED") {
    return this.http.patch<{ alert: Alert }>(`/api/v1/alerts/${id}`, { status });
  }
}