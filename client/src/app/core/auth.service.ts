import { Injectable, inject, signal, computed } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Router } from "@angular/router";
import { tap } from "rxjs";
import type { AuthResponse, User } from "./models";

const ACCESS_KEY = "sx_access";
const REFRESH_KEY = "sx_refresh";
const USER_KEY = "sx_user";

@Injectable({ providedIn: "root" })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private userSignal = signal<User | null>(this.readUser());
  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);

  login(email: string, password: string) {
    return this.http
      .post<AuthResponse>("/api/v1/auth/login", { email, password })
      .pipe(tap((res) => this.store(res)));
  }

  logout() {
    const refresh = localStorage.getItem(REFRESH_KEY);
    if (refresh) {
      this.http.post("/api/v1/auth/logout", { refreshToken: refresh }).subscribe({
        complete: () => this.clear(),
        error: () => this.clear(),
      });
    } else {
      this.clear();
    }
  }

  getAccessToken() { return localStorage.getItem(ACCESS_KEY); }
  getRefreshToken() { return localStorage.getItem(REFRESH_KEY); }
  setTokens(access: string, refresh: string) {
    localStorage.setItem(ACCESS_KEY, access);
    localStorage.setItem(REFRESH_KEY, refresh);
  }

  private store(res: AuthResponse) {
    localStorage.setItem(ACCESS_KEY, res.accessToken);
    localStorage.setItem(REFRESH_KEY, res.refreshToken);
    localStorage.setItem(USER_KEY, JSON.stringify(res.user));
    this.userSignal.set(res.user);
  }

  private clear() {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(USER_KEY);
    this.userSignal.set(null);
    this.router.navigate(["/login"]);
  }

  private readUser(): User | null {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  }
}