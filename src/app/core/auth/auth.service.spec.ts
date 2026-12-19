import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { RuntimeConfigService } from '../services/runtime-config.service';
import { LoginResponse, RefreshResponse } from '../models/auth.models';

const BASE = 'https://api.test';
const REFRESH_KEY = 'forma_refresh_token';

const LOGIN_RES: LoginResponse = {
  user: {
    id: 'u1',
    publicId: 'pub1',
    name: 'Admin',
    email: 'admin@example.com',
    createdAt: '2026-01-01T00:00:00Z',
    emailVerified: true,
  },
  accessToken: 'access-1',
  refreshToken: 'refresh-1',
  tokenType: 'Bearer',
  expiresIn: 3600,
  refreshExpiresIn: 7776000,
};

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const config = TestBed.inject(RuntimeConfigService);
    const loading = config.load();
    http.expectOne('/runtime-config.json').flush({ apiBaseUrl: BASE, androidDownloadUrl: '' });
    await loading;
    service = TestBed.inject(AuthService);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('login stores the access token in memory and the refresh token in sessionStorage', () => {
    service.login({ email: 'admin@example.com', password: 'pw' }).subscribe();
    const req = http.expectOne(`${BASE}/api/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush(LOGIN_RES);

    expect(service.accessToken).toBe('access-1');
    expect(service.isAuthenticated()).toBeTrue();
    expect(sessionStorage.getItem(REFRESH_KEY)).toBe('refresh-1');
  });

  it('refreshAccessToken rotates both tokens on success', async () => {
    sessionStorage.setItem(REFRESH_KEY, 'old-refresh');
    const refreshRes: RefreshResponse = {
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
      tokenType: 'Bearer',
      expiresIn: 3600,
      refreshExpiresIn: 7776000,
    };

    const resultPromise = service.refreshAccessToken();
    const req = http.expectOne(`${BASE}/api/auth/refresh`);
    expect(req.request.body).toEqual({ refreshToken: 'old-refresh' });
    req.flush(refreshRes);

    const token = await resultPromise;
    expect(token).toBe('access-2');
    expect(service.accessToken).toBe('access-2');
    expect(sessionStorage.getItem(REFRESH_KEY)).toBe('refresh-2');
  });

  it('refreshAccessToken clears the session when the backend rejects the refresh token', async () => {
    sessionStorage.setItem(REFRESH_KEY, 'stale-refresh');

    const resultPromise = service.refreshAccessToken();
    const req = http.expectOne(`${BASE}/api/auth/refresh`);
    req.flush({ message: 'invalid' }, { status: 401, statusText: 'Unauthorized' });

    const token = await resultPromise;
    expect(token).toBeNull();
    expect(service.accessToken).toBeNull();
    expect(sessionStorage.getItem(REFRESH_KEY)).toBeNull();
  });

  it('de-duplicates concurrent refresh calls behind a single HTTP request', async () => {
    sessionStorage.setItem(REFRESH_KEY, 'shared-refresh');

    const first = service.refreshAccessToken();
    const second = service.refreshAccessToken();

    // Only ONE request should have gone out for both callers.
    const req = http.expectOne(`${BASE}/api/auth/refresh`);
    req.flush({
      accessToken: 'access-shared',
      refreshToken: 'refresh-shared',
      tokenType: 'Bearer',
      expiresIn: 3600,
      refreshExpiresIn: 7776000,
    } as RefreshResponse);

    const [a, b] = await Promise.all([first, second]);
    expect(a).toBe('access-shared');
    expect(b).toBe('access-shared');
  });

  it('logout clears the session locally even if the server call fails', async () => {
    sessionStorage.setItem(REFRESH_KEY, 'refresh-x');
    (service as any).accessTokenSig.set('access-x');

    const logoutPromise = service.logout();
    const req = http.expectOne(`${BASE}/api/auth/logout`);
    req.flush({ message: 'server error' }, { status: 500, statusText: 'Server Error' });

    await logoutPromise;
    expect(service.accessToken).toBeNull();
    expect(service.isAuthenticated()).toBeFalse();
    expect(sessionStorage.getItem(REFRESH_KEY)).toBeNull();
  });

  it('verifyAdmin clears the session on a 403 (authenticated but not ADMIN)', async () => {
    sessionStorage.setItem(REFRESH_KEY, 'refresh-y');
    (service as any).accessTokenSig.set('access-y');

    const mePromise = service.verifyAdmin();
    const req = http.expectOne(`${BASE}/api/admin/me`);
    req.flush({ message: 'forbidden' }, { status: 403, statusText: 'Forbidden' });

    const me = await mePromise;
    expect(me).toBeNull();
    expect(service.accessToken).toBeNull();
    expect(sessionStorage.getItem(REFRESH_KEY)).toBeNull();
  });

  it('restoreSession is a no-op when no refresh token is stored', async () => {
    await service.restoreSession();
    http.expectNone(`${BASE}/api/auth/refresh`);
    expect(service.isAuthenticated()).toBeFalse();
  });
});
