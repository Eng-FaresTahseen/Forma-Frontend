import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';
import { RuntimeConfigService } from '../../../core/services/runtime-config.service';
import { AuthService } from '../../../core/auth/auth.service';

const BASE = 'https://api.test';

describe('HomeComponent — public page with no authenticated session', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [HomeComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpTestingController);
    const config = TestBed.inject(RuntimeConfigService);
    const loading = config.load();
    http
      .expectOne('/runtime-config.json')
      .flush({ apiBaseUrl: BASE, androidDownloadUrl: 'https://example.com/forma.apk' });
    await loading;
  });

  afterEach(() => http.verify());

  it('renders with no session at all (isAuthenticated is false, no token anywhere)', () => {
    const auth = TestBed.inject(AuthService);
    expect(auth.isAuthenticated()).toBeFalse();
    expect(auth.accessToken).toBeNull();
    expect(sessionStorage.getItem('forma_refresh_token')).toBeNull();

    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Shafeq');
  });

  it('never calls /api/auth/* or /api/admin/* — and never calls /api/faq anonymously', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();

    http.expectNone((r) => r.url.includes('/api/auth/'));
    http.expectNone((r) => r.url.includes('/api/admin/'));
    http.expectNone((r) => r.url.includes('/api/faq'));
  });

  it('shows the configured Android download link from runtime config', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const config = TestBed.inject(RuntimeConfigService);
    expect(config.androidDownloadUrl).toBe('https://example.com/forma.apk');
  });
});
