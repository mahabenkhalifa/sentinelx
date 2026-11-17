import { Component, inject, OnInit, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { DatePipe } from "@angular/common";
import { ApiService } from "../../core/api.service";
import type { Source } from "../../core/models";

@Component({
  selector: "app-sources",
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <h1 class="page-title">Sources</h1>
    <div class="create-box">
      <h2>Create a source</h2>
      <p class="hint">Sources are machines that push events. You'll get an API key to use with <code>POST /api/v1/ingest</code>.</p>
      <div class="row">
        <input [(ngModel)]="newName" placeholder="Source name (e.g. Web Server 1)" />
        <select [(ngModel)]="newType">
          <option value="SIMULATOR">SIMULATOR</option>
          <option value="WEBHOOK">WEBHOOK</option>
          <option value="AGENT">AGENT</option>
        </select>
        <button (click)="create()" [disabled]="!newName || creating()">
          {{ creating() ? "Creating…" : "Create" }}
        </button>
      </div>
      @if (newApiKey()) {
        <div class="key-box">
          <strong>⚠️ Save this API key — you won't see it again</strong>
          <code class="key">{{ newApiKey() }}</code>
          <button (click)="copyKey()">{{ copied() ? "Copied!" : "Copy" }}</button>
        </div>
      }
    </div>
    <h2>Your sources</h2>
    @if (loading()) {
      <p class="empty">Loading…</p>
    } @else if (sources().length === 0) {
      <p class="empty">No sources yet.</p>
    } @else {
      <table>
        <thead>
          <tr><th>Name</th><th>Type</th><th>Key prefix</th><th>Last event</th><th>Created</th><th></th></tr>
        </thead>
        <tbody>
          @for (s of sources(); track s.id) {
            <tr>
              <td>{{ s.name }}</td>
              <td><code>{{ s.type }}</code></td>
              <td><code>{{ s.prefix }}…</code></td>
              <td>{{ s.lastEventAt ? (s.lastEventAt | date:'short') : "Never" }}</td>
              <td>{{ s.createdAt | date:'short' }}</td>
              <td><button class="danger" (click)="revoke(s.id)">Revoke</button></td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
  styles: [`
    .page-title { margin: 0 0 1.5rem; font-size: 1.5rem; color: #0f172a; }
    h2 { font-size: 1rem; margin: 1.5rem 0 0.75rem; color: #334155; }
    .create-box { background: #fff; border: 1px solid #e2e8f0; border-radius: 0.5rem; padding: 1.25rem; }
    .create-box h2 { margin-top: 0; }
    .hint { font-size: 0.8rem; color: #64748b; margin: 0 0 1rem; }
    .row { display: flex; gap: 0.5rem; }
    input, select { padding: 0.5rem 0.7rem; border: 1px solid #cbd5e1; border-radius: 0.375rem; font-size: 0.85rem; flex: 1; }
    button { padding: 0.5rem 1rem; background: #0284c7; color: #fff; border: 0; border-radius: 0.375rem; cursor: pointer; font-size: 0.85rem; }
    button:disabled { opacity: 0.5; cursor: not-allowed; }
    button.danger { background: #dc2626; padding: 0.35rem 0.7rem; font-size: 0.75rem; }
    .key-box { margin-top: 1rem; padding: 0.85rem; background: #fef3c7; border: 1px solid #fcd34d; border-radius: 0.375rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .key { background: #fff; padding: 0.4rem 0.6rem; border-radius: 0.25rem; font-family: monospace; font-size: 0.75rem; word-break: break-all; }
    .key-box button { align-self: flex-start; background: #92400e; }
    table { width: 100%; border-collapse: collapse; background: #fff; border: 1px solid #e2e8f0; border-radius: 0.5rem; overflow: hidden; font-size: 0.85rem; }
    thead { background: #f1f5f9; }
    th { text-align: left; padding: 0.6rem 0.8rem; color: #475569; font-size: 0.75rem; text-transform: uppercase; font-weight: 600; }
    td { padding: 0.6rem 0.8rem; border-top: 1px solid #f1f5f9; }
    code { background: #f1f5f9; padding: 0.1rem 0.35rem; border-radius: 0.25rem; font-size: 0.75rem; color: #334155; }
    .empty { color: #94a3b8; font-size: 0.85rem; }
  `],
})
export class SourcesComponent implements OnInit {
  private api = inject(ApiService);
  sources = signal<Source[]>([]);
  loading = signal(false);
  newName = "";
  newType: "SIMULATOR" | "WEBHOOK" | "AGENT" = "SIMULATOR";
  creating = signal(false);
  newApiKey = signal<string | null>(null);
  copied = signal(false);

  ngOnInit() { this.reload(); }

  reload() {
    this.loading.set(true);
    this.api.listSources().subscribe({
      next: (res) => { this.sources.set(res.sources); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  create() {
    if (!this.newName) return;
    this.creating.set(true);
    this.api.createSource({ name: this.newName, type: this.newType }).subscribe({
      next: (res) => {
        this.newApiKey.set(res.apiKey);
        this.newName = "";
        this.creating.set(false);
        this.reload();
      },
      error: () => this.creating.set(false),
    });
  }

  copyKey() {
    const k = this.newApiKey();
    if (!k) return;
    navigator.clipboard.writeText(k);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 2000);
  }

  revoke(id: string) {
    if (!confirm("Revoke this source? It will no longer be able to push events.")) return;
    this.api.revokeSource(id).subscribe(() => this.reload());
  }
}