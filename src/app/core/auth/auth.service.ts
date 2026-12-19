import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, firstValueFrom, of, tap, throwError } from 'rxjs';
import { RuntimeConfigService } from '../services/runtime-config.service';
import {
  AdminMe,
  AuthUser,
  LoginRequest,
  LoginResponse,
  RefreshResponse,
} from '../models/auth.models';

/**
 * Session storage key for the refresh token ONLY. The access token is kept
 * strictly in memory (signal below) and is never persisted — per spec:
 * "Keep the access token in memory where practical and use session-scoped
 * storage for the refresh token if persistence across reloads is needed."
 * Passwords and access tokens are never logged or stored.
 */
const REFRESH_TOKEN_KEY = 'forma_refresh_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  private readonly accessTokenSig = signal<string | null>(null);
  private readonly currentUserSig = signal<AuthUser | null>(null);
  private readonly adminMeSig = signal<AdminMe | null>(null);

  readonly isAuthenticated = computed(() => this.accessTokenSig() !== null);
  readonly currentUser = computed(() => this.currentUserSig());
  readonly adminMe = computed(() => this.adminMeSig());
  readonly isAdmin = computed(() => this.adminMeSig()?.role === 'ADMIN');

  /** Shared in-flight refresh promise so concurrent 401s trigger ONE refresh call. */
  private refreshInFlight: Promise<string | null> | null = null;

  private get baseUrl(): string {
    return this.config.apiBaseUrl;
  }

  get accessToken(): string | null {
    return this.accessTokenSig();
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/api/auth/login`, request).pipe(
      tap((res) => this.applySession(res))
    );
  }

  /** Verifies ADMIN role against the backend. Never trust a locally stored role. */
  async verifyAdmin(): Promise<AdminMe | null> {
    try {
      const me = await firstValueFrom(
        this.http.get<AdminMe>(`${this.baseUrl}/api/admin/me`)
      );
      this.adminMeSig.set(me);
      return me;
    } catch (err: any) {
      if (err?.status === 403) {
        // Authenticated but not an admin: clear session, do not retry/refresh.
        this.clearSession();
      }
      return null;
    }
  }

  /** Called once on app start to restore a session using the stored refresh token. */
  async restoreSession(): Promise<void> {
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) return;
    const newAccessToken = await this.refreshAccessToken();
    if (!newAccessToken) {
      this.clearSession();
    }
  }

  /**
   * Performs the actual refresh call, but de-duplicates concurrent callers
   * (e.g. several 401s firing at once) behind a single shared promise.
   */
  refreshAccessToken(): Promise<string | null> {
    if (this.refreshInFlight) return this.refreshInFlight;

    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    if (!refreshToken) return Promise.resolve(null);

    this.refreshInFlight = firstValueFrom(
      this.http
        .post<RefreshResponse>(`${this.baseUrl}/api/auth/refresh`, { refreshToken })
        .pipe(
          tap((res) => {
            this.accessTokenSig.set(res.accessToken);
            sessionStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
          }),
          catchError(() => {
            this.clearSession();
            return of(null);
          })
        )
    )
      .then((res) => res?.accessToken ?? null)
      .finally(() => {
        this.refreshInFlight = null;
      });

    return this.refreshInFlight;
  }

  async logout(): Promise<void> {
    const refreshToken = sessionStorage.getItem(REFRESH_TOKEN_KEY);
    this.clearSession();
    if (!refreshToken) return;
    try {
      await firstValueFrom(
        this.http.post(`${this.baseUrl}/api/auth/logout`, { refreshToken })
      );
    } catch {
      // Session is already cleared locally regardless of server outcome.
    }
  }

  private applySession(res: LoginResponse): void {
    this.accessTokenSig.set(res.accessToken);
    this.currentUserSig.set(res.user);
    sessionStorage.setItem(REFRESH_TOKEN_KEY, res.refreshToken);
  }

  private clearSession(): void {
    this.accessTokenSig.set(null);
    this.currentUserSig.set(null);
    this.adminMeSig.set(null);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}
