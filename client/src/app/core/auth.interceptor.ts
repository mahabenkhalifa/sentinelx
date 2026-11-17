import { inject } from "@angular/core";
import {
  HttpInterceptorFn, HttpErrorResponse, HttpClient,
} from "@angular/common/http";
import { catchError, switchMap, throwError } from "rxjs";
import { AuthService } from "./auth.service";

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const http = inject(HttpClient);

  const token = auth.getAccessToken();
  const authReq = token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      const isAuthCall = req.url.includes("/auth/login") || req.url.includes("/auth/refresh");
      if (err.status === 401 && !isAuthCall) {
        const refresh = auth.getRefreshToken();
        if (!refresh) {
          auth.logout();
          return throwError(() => err);
        }
        return http
          .post<{ accessToken: string; refreshToken: string }>(
            "/api/v1/auth/refresh",
            { refreshToken: refresh }
          )
          .pipe(
            switchMap((tokens) => {
              auth.setTokens(tokens.accessToken, tokens.refreshToken);
              const retry = req.clone({
                setHeaders: { Authorization: `Bearer ${tokens.accessToken}` },
              });
              return next(retry);
            }),
            catchError((refreshErr) => {
              auth.logout();
              return throwError(() => refreshErr);
            })
          );
      }
      return throwError(() => err);
    })
  );
};