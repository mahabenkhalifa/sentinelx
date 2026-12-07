import { Component, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { DatePipe } from "@angular/common";
import { ApiService } from "../../core/api.service";
import type { Alert } from "../../core/models";

@Component({
  selector: "app-alerts",
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <h1 class="page-title">Alerts</h1>
    <div class="filters">
      <label>Status
        <select [(ngModel)]="statusFilter" (change)="reload()">
          <option value="">All</option>
          <option value="OPEN">OPEN</option>
          <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
          <option value="CLOSED">CLOSED</option>
        </select>
      </label>
      <button (click)="reload()">Refresh</button>
    </div>
    @if (loading()) {
      <p class="empty">Loading…</p>
    } @else if (alerts().length === 0) {
      <p class="empty">No alerts found.</p>
    } @else {
      <div class="alert-list">
          @for (a of alerts(); track a.id || a._id) {          <div class="alert-row" [class]="'sev-' + a.severity.toLowerCase()">
            <div class="left">
              <span class="sev" [class]="a.severity.toLowerCase()">{{ a.severity }}</span>
              <div class="info">
                <div class="title">{{ a.title }}</div>
                <div class="meta">Rule: <code>{{ a.ruleName }}</code> · ×{{ a.count }} · last seen {{ a.lastSeenAt | date:'short' }}</div>
              </div>
            </div>
            
            <!-- NEW: Triage Actions -->
            <div class="actions">
              @if (a.status === 'OPEN') {
                <button class="btn-ack" (click)="updateStatus(a.id || a._id!, 'ACKNOWLEDGED')">Acknowledge</button>
                <button class="btn-close" (click)="updateStatus(a.id || a._id!, 'CLOSED')">Close</button>
              } @else {
                <span class="status" [class]="a.status.toLowerCase()">{{ a.status }}</span>
              }
            </div>
            
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .page-title { margin: 0 0 1.5rem; font-size: 1.5rem; color: #0f172a; }
    .filters { display: flex; gap: 1rem; align-items: end; margin-bottom: 1rem; }
    label { font-size: 0.8rem; color: #475569; display: flex; flex-direction: column; gap: 0.25rem; }
    select { padding: 0.4rem 0.6rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; font-size: 0.85rem; }
    .filters button { padding: 0.45rem 1rem; background: #0284c7; color: #fff; border: 0; border-radius: 0.375rem; cursor: pointer; font-size: 0.85rem; }
    .alert-list { display: flex; flex-direction: column; gap: 0.5rem; }
    .alert-row { display: flex; justify-content: space-between; align-items: center; padding: 0.85rem 1rem; background: #fff; border: 1px solid #e2e8f0; border-left: 4px solid #cbd5e1; border-radius: 0.5rem; }
    .alert-row.sev-low { border-left-color: #3b82f6; }
    .alert-row.sev-medium { border-left-color: #f59e0b; }
    .alert-row.sev-high { border-left-color: #ea580c; }
    .alert-row.sev-critical { border-left-color: #dc2626; }
    .left { display: flex; gap: 0.85rem; align-items: center; }
    .sev { font-size: 0.7rem; font-weight: 700; padding: 0.2rem 0.5rem; border-radius: 0.25rem; }
    .sev.low { background: #dbeafe; color: #1e40af; }
    .sev.medium { background: #fef3c7; color: #92400e; }
    .sev.high { background: #fed7aa; color: #9a3412; }
    .sev.critical { background: #fecaca; color: #991b1b; }
    .title { font-weight: 600; color: #0f172a; }
    .meta { font-size: 0.78rem; color: #64748b; margin-top: 0.15rem; }
    code { background: #f1f5f9; padding: 0.05rem 0.3rem; border-radius: 0.25rem; font-size: 0.75rem; }
    .status { font-size: 0.7rem; font-weight: 600; padding: 0.2rem 0.55rem; border-radius: 999px; text-transform: uppercase; }
    .status.open { background: #fef2f2; color: #b91c1c; }
    .status.acknowledged { background: #fef3c7; color: #92400e; }
    .status.closed { background: #d1fae5; color: #065f46; }
    .empty { color: #94a3b8; font-size: 0.85rem; }
    
    /* NEW: Button Styles */
    .actions { display: flex; gap: 0.5rem; align-items: center; }
    .btn-ack { background: #f59e0b; color: white; border: none; padding: 0.3rem 0.6rem; border-radius: 0.375rem; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
    .btn-ack:hover { background: #d97706; }
    .btn-close { background: #10b981; color: white; border: none; padding: 0.3rem 0.6rem; border-radius: 0.375rem; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
    .btn-close:hover { background: #059669; }
  `],
})
export class AlertsComponent implements OnInit {
  private api = inject(ApiService);
  alerts = signal<Alert[]>([]);
  loading = signal(false);
  statusFilter = "";

  ngOnInit() { this.reload(); }

  reload() {
    this.loading.set(true);
    this.api.listAlerts({ status: this.statusFilter || undefined, limit: 100 }).subscribe({
      next: (res) => { this.alerts.set(res.alerts); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  updateStatus(id: string, status: 'ACKNOWLEDGED' | 'CLOSED') {
    this.api.updateAlertStatus(id, status).subscribe({
      next: () => {
          this.alerts.update(currentAlerts => 
          currentAlerts.map(a => (a.id || a._id) === id ? { ...a, status } : a)
        );
      },
      error: (err) => console.error("Failed to update status", err)
    });
  }
}