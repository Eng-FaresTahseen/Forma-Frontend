import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authInterceptor } from './auth.interceptor';
import { AuthService } from '../auth/auth.service';
import { RuntimeConfigService } from '../services/runtime-config.service';

const BASE = 'https://api.test';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  let auth: AuthService;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const config = TestBed.inject(RuntimeConfigService);
    const loading = config.load();
    http.expectOne('/runtime-config.json').flush({ apiBaseUrl: BASE, androidDownloadUrl: '' });
    await loading;
    client = TestBed.inject(HttpClient);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  it('attaches the Bearer token to an authenticated request', () => {
    (auth as any).accessTokenSig.set('access-1');
    client.get(`${BASE}/api/admin/users`).subscribe();
    const req = http.expectOne(`${BASE}/api/admin/users`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer access-1');
    req.flush({});
  });

  it('never attaches a token to the auth endpoints themselves', () => {
    (auth as any).accessTokenSig.set('access-1');
    client.post(`${BASE}/api/auth/login`, { email: 'a@a.com', password: 'pw' }).subscribe();
    const req = http.expectOne(`${BASE}/api/auth/login`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('on a 401, refreshes once and retries the original request exactly once', fakeAsync(() => {
    (auth as any).accessTokenSig.set('expired-token');
    sessionStorage.setItem('forma_refresh_token', 'refresh-1');

    let result: unknown;
    client.get(`${BASE}/api/admin/users`).subscribe((res) => (result = res));

    const firstReq = http.expectOne(`${BASE}/api/admin/users`);
    expect(firstReq.request.headers.get('Authorization')).toBe('Bearer expired-token');
    firstReq.flush({ message: 'expired' }, { status: 401, statusText: 'Unauthorized' });
    tick(); // let the refresh() promise's HTTP call go out

    const refreshReq = http.expectOne(`${BASE}/api/auth/refresh`);
    refreshReq.flush({
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
      tokenType: 'Bearer',
      expiresIn: 3600,
      refreshExpiresIn: 7776000,
    });
    tick(); // let the promise resolve and the retried request go out

    const retryReq = http.expectOne(`${BASE}/api/admin/users`);
    expect(retryReq.request.headers.get('Authorization')).toBe('Bearer access-2');
    retryReq.flush({ ok: true });
    tick();

    expect(result).toEqual({ ok: true });
  }));

  it('shares a single refresh call across two concurrent 401 responses (no refresh loop)', fakeAsync(() => {
    (auth as any).accessTokenSig.set('expired-token');
    sessionStorage.setItem('forma_refresh_token', 'refresh-1');

    client.get(`${BASE}/api/admin/users`).subscribe();
    client.get(`${BASE}/api/admin/dashboard/summary`).subscribe();

    const reqA = http.expectOne(`${BASE}/api/admin/users`);
    const reqB = http.expectOne(`${BASE}/api/admin/dashboard/summary`);
    reqA.flush({ message: 'expired' }, { status: 401, statusText: 'Unauthorized' });
    reqB.flush({ message: 'expired' }, { status: 401, statusText: 'Unauthorized' });
    tick();

    // Exactly ONE refresh call for both failed requests.
    const refreshReq = http.expectOne(`${BASE}/api/auth/refresh`);
    refreshReq.flush({
      accessToken: 'access-2',
      refreshToken: 'refresh-2',
      tokenType: 'Bearer',
      expiresIn: 3600,
      refreshExpiresIn: 7776000,
    });
    tick();

    http.expectOne(`${BASE}/api/admin/users`).flush({});
    http.expectOne(`${BASE}/api/admin/dashboard/summary`).flush({});
    tick();
  }));

  it('logs out (no further requests) when the refresh itself fails — never loops', fakeAsync(() => {
    (auth as any).accessTokenSig.set('expired-token');
    sessionStorage.setItem('forma_refresh_token', 'refresh-1');

    let errored = false;
    client.get(`${BASE}/api/admin/users`).subscribe({ error: () => (errored = true) });

    const firstReq = http.expectOne(`${BASE}/api/admin/users`);
    firstReq.flush({ message: 'expired' }, { status: 401, statusText: 'Unauthorized' });
    tick();

    const refreshReq = http.expectOne(`${BASE}/api/auth/refresh`);
    refreshReq.flush({ message: 'invalid' }, { status: 401, statusText: 'Unauthorized' });
    tick();

    http.expectNone(`${BASE}/api/admin/users`);
    expect(errored).toBeTrue();
    expect(auth.isAuthenticated()).toBeFalse();
  }));

  it('never treats a 403 as a refreshable 401', () => {
    (auth as any).accessTokenSig.set('access-1');

    let errored = false;
    client.get(`${BASE}/api/admin/me`).subscribe({ error: () => (errored = true) });

    const req = http.expectOne(`${BASE}/api/admin/me`);
    req.flush({ message: 'forbidden' }, { status: 403, statusText: 'Forbidden' });

    http.expectNone(`${BASE}/api/auth/refresh`);
    expect(errored).toBeTrue();
  });
});
