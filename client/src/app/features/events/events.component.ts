import { Component, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { DatePipe, JsonPipe } from "@angular/common";
import { ApiService } from "../../core/api.service";
import type { SecurityEvent, Severity } from "../../core/models";

@Component({
  selector: "app-events",
  standalone: true,
  imports: [FormsModule, DatePipe, JsonPipe],
  template: `
    <h1 class="page-title">Events</h1>
    <div class="filters">
      <label>Severity
        <select [(ngModel)]="severityFilter" (change)="reload()">
          <option value="">All</option>
          <option value="INFO">INFO</option>
          <option value="LOW">LOW</option>
          <option value="MEDIUM">MEDIUM</option>
          <option value="HIGH">HIGH</option>
          <option value="CRITICAL">CRITICAL</option>
        </select>
      </label>
      <label>Event type
        <input [(ngModel)]="eventTypeFilter" (change)="reload()" placeholder="login_failed…" />
      </label>
      <button (click)="reload()">Refresh</button>
    </div>
    @if (loading()) {
      <p class="empty">Loading…</p>
    } @else if (events().length === 0) {
      <p class="empty">No events match your filters.</p>
    } @else {
      <table>
        <thead>
          <tr><th>When</th><th>Severity</th><th>Type</th><th>Source IP</th><th>Actor</th><th>Payload</th></tr>
        </thead>
        <tbody>
          @for (e of events(); track e.id) {
            <tr>
              <td class="when">{{ e.occurredAt | date:'medium' }}</td>
              <td><span class="sev" [class]="e.severity.toLowerCase()">{{ e.severity }}</span></td>
              <td><code>{{ e.eventType }}</code></td>
              <td>{{ e.sourceIp || "—" }}</td>
              <td>{{ e.actor || "—" }}</td>
              <td class="payload"><code>{{ e.payload | json }}</code></td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: [`
    .page-title { margin: 0 0 1.5rem; font-size: 1.5rem; color: #0f172a; }
    .filters { display: flex; gap: 1rem; align-items: end; margin-bottom: 1rem; flex-wrap: wrap; }
    label { font-size: 0.8rem; color: #475569; display: flex; flex-direction: column; gap: 0.25rem; }
    select, input { padding: 0.4rem 0.6rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; font-size: 0.85rem; }
    button { padding: 0.45rem 1rem; background: #0284c7; color: #fff; border: 0; border-radius: 0.375rem; cursor: pointer; font-size: 0.85rem; }
    button:hover { background: #0369a1; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 0.5rem; overflow: hidden; font-size: 0.85rem; }
    thead { background: #f1f5f9; }
    th { text-align: left; padding: 0.6rem 0.8rem; color: #475569; font-weight: 600; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.03em; }
    td { padding: 0.6rem 0.8rem; border-top: 1px solid #f1f5f9; vertical-align: middle; }
    .when { color: #64748b; white-space: nowrap; }
    code { background: #f1f5f9; padding: 0.1rem 0.35rem; border-radius: 0.25rem; font-size: 0.75rem; color: #334155; }
    .payload code { max-width: 320px; display: inline-block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sev { font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.4rem; border-radius: 0.25rem; text-align: center; }
    .sev.info { background: #e2e8f0; color: #475569; }
    .sev.low { background: #dbeafe; color: #1e40af; }
    .sev.medium { background: #fef3c7; color: #92400e; }
    .sev.high { background: #fed7aa; color: #9a3412; }
    .sev.critical { background: #fecaca; color: #991b1b; }
    .empty { color: #94a3b8; font-size: 0.85rem; }
  `],
})
export class EventsComponent implements OnInit {
  private api = inject(ApiService);
  events = signal<SecurityEvent[]>([]);
  loading = signal(false);
  severityFilter = "";
  eventTypeFilter = "";

  ngOnInit() { this.reload(); }

  reload() {
    this.loading.set(true);
    this.api.listEvents({
      severity: (this.severityFilter as Severity) || undefined,
      eventType: this.eventTypeFilter || undefined,
      limit: 50,
    }).subscribe({
      next: (res) => { this.events.set(res.events); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}