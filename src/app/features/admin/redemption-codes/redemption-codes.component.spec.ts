import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RedemptionCodesComponent } from './redemption-codes.component';
import { RuntimeConfigService } from '../../../core/services/runtime-config.service';

const BASE = 'https://api.test';

describe('RedemptionCodesComponent — one-time raw code display', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.removeItem('__redemption_probe__');
    TestBed.configureTestingModule({
      imports: [RedemptionCodesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const config = TestBed.inject(RuntimeConfigService);
    const loading = config.load();
    http.expectOne('/runtime-config.json').flush({ apiBaseUrl: BASE, androidDownloadUrl: '' });
    await loading;
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  function createAndFlushInitialList(fixture = TestBed.createComponent(RedemptionCodesComponent)) {
    fixture.detectChanges();
    http
      .expectOne((r) => r.url === `${BASE}/api/admin/redemption-codes` && r.method === 'GET')
      .flush({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 });
    fixture.detectChanges();
    return fixture;
  }

  it('shows the raw code in the dialog immediately after creation, and it is not in localStorage', () => {
    const fixture = createAndFlushInitialList();
    const component = fixture.componentInstance as any;

    component.durationDays = 30;
    component.label = 'Launch Campaign';
    component.create();

    const req = http.expectOne(
      (r) => r.url === `${BASE}/api/admin/redemption-codes` && r.method === 'POST'
    );
    req.flush({
      code: 'FORMA-RAW-CODE-XYZ',
      details: {
        id: 'c1',
        label: 'Launch Campaign',
        durationDays: 30,
        redeemBefore: null,
        status: 'ACTIVE',
        createdAt: '2026-01-01T00:00:00Z',
        createdBy: 'admin1',
        redeemedAt: null,
        redeemedBy: null,
        revokedAt: null,
        revokedBy: null,
      },
    });

    // The list reloads after creation; flush it so the component settles.
    http
      .expectOne((r) => r.url === `${BASE}/api/admin/redemption-codes` && r.method === 'GET')
      .flush({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 });

    fixture.detectChanges();
    expect(component.rawCode()).toBe('FORMA-RAW-CODE-XYZ');

    // The code is shown via [value] on a readonly <input>, which is a DOM
    // property, not an HTML attribute — it will not appear in innerHTML, so
    // read it the same way a user would see it: the input's current value.
    const codeInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('div[role="dialog"] input[readonly]');
    expect(codeInput).not.toBeNull();
    expect(codeInput!.value).toBe('FORMA-RAW-CODE-XYZ');

    const html: string = fixture.nativeElement.innerHTML;
    expect(html).toContain('This is the only time the code is shown');

    // Never written to localStorage, sessionStorage or anywhere persistent.
    expect(JSON.stringify(localStorage)).not.toContain('FORMA-RAW-CODE-XYZ');
    expect(JSON.stringify(sessionStorage)).not.toContain('FORMA-RAW-CODE-XYZ');
  });

  it('clears the in-memory raw code once the dialog is dismissed, so it cannot be shown twice', () => {
    const fixture = createAndFlushInitialList();
    const component = fixture.componentInstance as any;

    component.rawCode.set('ONE-TIME-CODE');
    fixture.detectChanges();
    let codeInput: HTMLInputElement | null =
      fixture.nativeElement.querySelector('div[role="dialog"] input[readonly]');
    expect(codeInput).not.toBeNull();
    expect(codeInput!.value).toBe('ONE-TIME-CODE');

    component.dismissCode();
    fixture.detectChanges();
    expect(component.rawCode()).toBeNull();
    codeInput = fixture.nativeElement.querySelector('div[role="dialog"] input[readonly]');
    expect(codeInput).toBeNull();
  });

  it('revoke sends no request body', () => {
    const fixture = createAndFlushInitialList();
    const component = fixture.componentInstance as any;

    component.revoke({ id: 'c1', label: 'x' } as any);
    const req = http.expectOne(
      (r) => r.url === `${BASE}/api/admin/redemption-codes/c1/revoke` && r.method === 'POST'
    );
    expect(req.request.body).toBeNull();
    req.flush({
      id: 'c1',
      label: 'x',
      durationDays: 30,
      redeemBefore: null,
      status: 'REVOKED',
      createdAt: '2026-01-01T00:00:00Z',
      createdBy: 'admin1',
      redeemedAt: null,
      redeemedBy: null,
      revokedAt: '2026-01-02T00:00:00Z',
      revokedBy: 'admin1',
    });

    http
      .expectOne((r) => r.url === `${BASE}/api/admin/redemption-codes` && r.method === 'GET')
      .flush({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 });
  });
});
