import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';

/**
 * Attaches the Bearer access token to every outgoing request.
 * On a 401 (expired token), triggers ONE shared refresh (de-duplicated
 * inside AuthService.refreshAccessToken) and retries the original request
 * exactly once. If refresh fails, the user is logged out — never looped.
 * A 403 is NEVER treated as a refreshable 401 (per spec section 18).
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  // Never attach a token to the auth endpoints themselves.
  const isAuthEndpoint = /\/api\/auth\/(login|refresh|logout)$/.test(req.url);

  const token = auth.accessToken;
  const authReq = !isAuthEndpoint && token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        !isAuthEndpoint &&
        !(authReq as any)._formaRetried
      ) {
        return from(auth.refreshAccessToken()).pipe(
          switchMap((newToken) => {
            if (!newToken) {
              return throwError(() => error);
            }
            const retried = req.clone({
              setHeaders: { Authorization: `Bearer ${newToken}` },
            });
            (retried as any)._formaRetried = true;
            return next(retried);
          })
        );
      }
      return throwError(() => error);
    })
  );
};
