import { Component, inject, signal } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router } from "@angular/router";
import { AuthService } from "../../core/auth.service";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="wrap">
      <div class="card">
        <h1>SentinelX</h1>
        <p class="sub">Personal Security Operations Platform</p>
        <form (ngSubmit)="submit()">
          <label>Email</label>
          <input [(ngModel)]="email" name="email" type="email" required autocomplete="username" />
          <label>Password</label>
          <input [(ngModel)]="password" name="password" type="password" required autocomplete="current-password" />
          @if (error()) { <div class="error">{{ error() }}</div> }
          <button type="submit" [disabled]="loading()">
            {{ loading() ? "Signing in…" : "Sign in" }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .wrap { min-height: 100vh; display: grid; place-items: center; background: #0f172a; font-family: system-ui, sans-serif; }
    .card { background: #1e293b; padding: 2.5rem 2rem; border-radius: 0.75rem; width: 100%; max-width: 380px; color: #e2e8f0; }
    h1 { margin: 0 0 0.25rem; color: #38bdf8; font-size: 1.75rem; }
    .sub { margin: 0 0 1.5rem; color: #94a3b8; font-size: 0.85rem; }
    label { display: block; margin: 1rem 0 0.35rem; font-size: 0.85rem; color: #cbd5e1; }
    input { width: 100%; padding: 0.6rem 0.75rem; border-radius: 0.375rem; border: 1px solid #334155; background: #0f172a; color: #fff; font-size: 0.95rem; box-sizing: border-box; }
    input:focus { outline: none; border-color: #38bdf8; }
    button { width: 100%; margin-top: 1.5rem; padding: 0.7rem; background: #0284c7; color: #fff; border: 0; border-radius: 0.375rem; font-size: 0.95rem; cursor: pointer; font-weight: 600; }
    button:hover { background: #0369a1; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }
    .error { margin-top: 1rem; color: #f87171; font-size: 0.85rem; }
  `],
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  email = "admin@sentinelx.local";
  password = "";
  loading = signal(false);
  error = signal<string | null>(null);

  submit() {
    this.error.set(null);
    this.loading.set(true);
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.router.navigate(["/dashboard"]),
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.error ?? "Login failed");
      },
    });
  }
}