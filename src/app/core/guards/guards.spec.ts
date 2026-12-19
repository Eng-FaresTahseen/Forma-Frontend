import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin.guard';
import { AuthService } from '../auth/auth.service';
import { RuntimeConfigService } from '../services/runtime-config.service';

const BASE = 'https://api.test';

function runGuard(guard: typeof authGuard | typeof adminGuard) {
  return TestBed.runInInjectionContext(() => guard({} as any, {} as any));
}

describe('route guards', () => {
  let http: HttpTestingController;
  let auth: AuthService;
  let router: Router;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    const config = TestBed.inject(RuntimeConfigService);
    const loading = config.load();
    http.expectOne('/runtime-config.json').flush({ apiBaseUrl: BASE, androidDownloadUrl: '' });
    await loading;
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });

  describe('authGuard', () => {
    it('allows navigation when already authenticated, with no extra HTTP calls', async () => {
      (auth as any).accessTokenSig.set('access-1');
      const result = await runGuard(authGuard);
      expect(result).toBeTrue();
      http.expectNone(`${BASE}/api/auth/refresh`);
    });

    it('redirects to /admin/login when there is no session and nothing to restore', async () => {
      const result = (await runGuard(authGuard)) as UrlTree;
      expect(result).toBeInstanceOf(UrlTree);
      expect(router.serializeUrl(result)).toBe('/admin/login');
    });

    it('restores the session from a stored refresh token before allowing entry', async () => {
      sessionStorage.setItem('forma_refresh_token', 'stored-refresh');
      const resultPromise = runGuard(authGuard);
      const req = http.expectOne(`${BASE}/api/auth/refresh`);
      req.flush({
        accessToken: 'access-restored',
        refreshToken: 'refresh-restored',
        tokenType: 'Bearer',
        expiresIn: 3600,
        refreshExpiresIn: 7776000,
      });
      const result = await resultPromise;
      expect(result).toBeTrue();
    });
  });

  describe('adminGuard', () => {
    it('allows navigation when /api/admin/me confirms role === ADMIN', async () => {
      const resultPromise = runGuard(adminGuard);
      const req = http.expectOne(`${BASE}/api/admin/me`);
      req.flush({ id: 'u1', publicId: 'p1', name: 'A', email: 'a@a.com', role: 'ADMIN', plan: 'FREE' });
      const result = await resultPromise;
      expect(result).toBeTrue();
    });

    it('sends a non-admin USER to /admin/access-denied and never trusts a cached role', async () => {
      const resultPromise = runGuard(adminGuard);
      const req = http.expectOne(`${BASE}/api/admin/me`);
      req.flush({ message: 'forbidden' }, { status: 403, statusText: 'Forbidden' });
      const result = (await resultPromise) as UrlTree;
      expect(result).toBeInstanceOf(UrlTree);
      expect(router.serializeUrl(result)).toBe('/admin/access-denied');
    });
  });
});
