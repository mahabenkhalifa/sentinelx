import { Routes } from "@angular/router";
import { authGuard } from "./core/auth.guard";

export const routes: Routes = [
  { path: "", redirectTo: "/dashboard", pathMatch: "full" },
  {
    path: "login",
    loadComponent: () =>
      import("./features/login/login.component").then((m) => m.LoginComponent),
  },
  {
    path: "",
    loadComponent: () =>
      import("./shared/layout/layout.component").then((m) => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: "dashboard",
        loadComponent: () =>
          import("./features/dashboard/dashboard.component").then((m) => m.DashboardComponent),
      },
      {
        path: "events",
        loadComponent: () =>
          import("./features/events/events.component").then((m) => m.EventsComponent),
      },
      {
        path: "alerts",
        loadComponent: () =>
          import("./features/alerts/alerts.component").then((m) => m.AlertsComponent),
      },
      {
        path: "sources",
        loadComponent: () =>
          import("./features/sources/sources.component").then((m) => m.SourcesComponent),
      },
    ],
  },
  { path: "**", redirectTo: "/dashboard" },
];