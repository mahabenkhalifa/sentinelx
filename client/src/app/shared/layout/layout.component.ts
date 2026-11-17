import { Component, inject } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { AuthService } from "../../core/auth.service";

@Component({
  selector: "app-layout",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="logo">◈</span>
          <span>SentinelX</span>
        </div>
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
          <a routerLink="/events" routerLinkActive="active">Events</a>
          <a routerLink="/alerts" routerLinkActive="active">Alerts</a>
          <a routerLink="/sources" routerLinkActive="active">Sources</a>
        </nav>
        <div class="user">
          <div class="email">{{ auth.user()?.email }}</div>
          <div class="role">{{ auth.user()?.role }}</div>
          <button (click)="auth.logout()">Logout</button>
        </div>
      </aside>
      <main class="content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .shell { display: grid; grid-template-columns: 240px 1fr; min-height: 100vh; font-family: system-ui, -apple-system, sans-serif; }
    .sidebar { background: #0f172a; color: #cbd5e1; padding: 1.5rem 1rem; display: flex; flex-direction: column; gap: 1.5rem; }
    .brand { display: flex; align-items: center; gap: 0.5rem; font-size: 1.25rem; font-weight: 700; color: #38bdf8; }
    .logo { font-size: 1.5rem; }
    nav { display: flex; flex-direction: column; gap: 0.25rem; }
    nav a { color: #cbd5e1; text-decoration: none; padding: 0.5rem 0.75rem; border-radius: 0.375rem; font-size: 0.9rem; }
    nav a:hover { background: #1e293b; }
    nav a.active { background: #1e40af; color: #fff; }
    .user { margin-top: auto; border-top: 1px solid #334155; padding-top: 1rem; font-size: 0.8rem; }
    .email { color: #f1f5f9; margin-bottom: 0.25rem; word-break: break-all; }
    .role { color: #64748b; margin-bottom: 0.75rem; text-transform: uppercase; font-size: 0.7rem; }
    .user button { width: 100%; background: #dc2626; color: #fff; border: 0; padding: 0.5rem; border-radius: 0.375rem; cursor: pointer; font-size: 0.8rem; }
    .content { padding: 2rem; background: #f8fafc; overflow-y: auto; }
  `],
})
export class LayoutComponent {
  auth = inject(AuthService);
}