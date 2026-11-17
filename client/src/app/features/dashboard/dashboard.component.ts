import { Component, inject, OnInit, signal } from "@angular/core";
import { DatePipe, NgClass } from "@angular/common";
import { ApiService } from "../../core/api.service";
import type { Alert, SecurityEvent } from "../../core/models";

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [DatePipe, NgClass],
  template: `
    <h1 class="page-title">Dashboard</h1>
    <div class="stats">
      <div class="stat"><div class="label">Open alerts</div><div class="value">{{ openAlerts() }}</div></div>
      <div class="stat"><div class="label">Recent events</div><div class="value">{{ recentEvents().length }}</div></div>
      <div class="stat"><div class="label">Critical events</div><div class="value">{{ criticalCount() }}</div></div>
    </div>
    <div class="columns">
      <section>
        <h2>Recent alerts</h2>
        @if (recentAlerts().length === 0) {
          <p class="empty">No alerts yet.</p>
        }
        <ul class="list">
          @for (a of recentAlerts(); track a.id) {
            <li>
              <span class="sev" [ngClass]="a.severity.toLowerCase()">{{ a.severity }}</span>
              <span class="title">{{ a.title }}</span>
              <span class="count">×{{ a.count }}</span>
              <span class="time">{{ a.createdAt | date:'short' }}</span>
            </li>
          }
        </ul>
      </section>
      <section>
        <h2>Recent events</h2>
        @if (recentEvents().length === 0) {
          <p class="empty">No events yet.</p>
        }
        <ul class="list">
          @for (e of recentEvents(); track e.id) {
            <li>
              <span class="sev" [ngClass]="e.severity.toLowerCase()">{{ e.severity }}</span>
              <span class="title">{{ e.eventType }} @if (e.sourceIp) {<small> — {{ e.sourceIp }}</small>}</span>
              <span class="time">{{ e.occurredAt | date:'short' }}</span>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
  styles: [`
    .page-title { margin: 0 0 1.5rem; font-size: 1.5rem; color: #0f172a; }
    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 2rem; }
    .stat { background: #fff; padding: 1.25rem; border-radius: 0.5rem; border: 1px solid #e2e8f0; }
    .stat .label { font-size: 0.8rem; color: #64748b; margin-bottom: 0.5rem; }
    .stat .value { font-size: 2rem; font-weight: 700; color: #0f172a; }
    .columns { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; }
    h2 { font-size: 1rem; margin: 0 0 0.75rem; color: #334155; }
    .list { list-style: none; padding: 0; margin: 0; background: #fff; border: 1px solid #e2e8f0; border-radius: 0.5rem; }
    .list li { display: grid; grid-template-columns: 80px 1fr auto auto; gap: 0.75rem; align-items: center; padding: 0.6rem 0.9rem; border-bottom: 1px solid #f1f5f9; font-size: 0.85rem; }
    .list li:last-child { border-bottom: 0; }
    .sev { font-size: 0.7rem; font-weight: 700; padding: 0.15rem 0.4rem; border-radius: 0.25rem; text-align: center; }
    .sev.info { background: #e2e8f0; color: #475569; }
    .sev.low { background: #dbeafe; color: #1e40af; }
    .sev.medium { background: #fef3c7; color: #92400e; }
    .sev.high { background: #fed7aa; color: #9a3412; }
    .sev.critical { background: #fecaca; color: #991b1b; }
    .title { color: #0f172a; }
    .count { color: #64748b; font-size: 0.75rem; }
    .time { color: #94a3b8; font-size: 0.75rem; }
    .empty { color: #94a3b8; font-size: 0.85rem; }
    small { color: #64748b; }
  `],
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  recentAlerts = signal<Alert[]>([]);
  recentEvents = signal<SecurityEvent[]>([]);
  openAlerts = signal(0);
  criticalCount = signal(0);

  ngOnInit() {
    this.api.listAlerts({ status: "OPEN", limit: 10 }).subscribe((res) => {
      this.recentAlerts.set(res.alerts);
      this.openAlerts.set(res.alerts.length);
    });
    this.api.listEvents({ limit: 50 }).subscribe((res) => {
      this.recentEvents.set(res.events);
      this.criticalCount.set(res.events.filter((e) => e.severity === "CRITICAL").length);
    });
  }
}