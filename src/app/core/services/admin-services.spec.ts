import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { RuntimeConfigService } from './runtime-config.service';
import { SubscriptionRequestsService } from './subscription-requests.service';
import { RedemptionCodesService } from './redemption-codes.service';
import { AiSpendService } from './ai-spend.service';
import { AppReleaseService } from './app-release.service';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

const BASE = 'https://api.test';

describe('admin API services', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    const config = TestBed.inject(RuntimeConfigService);
    const loading = config.load();
    http.expectOne('/runtime-config.json').flush({ apiBaseUrl: BASE, androidDownloadUrl: '' });
    await loading;
  });

  afterEach(() => http.verify());

  it('runtime config exposes API url and null download url when empty', () => {
    const config = TestBed.inject(RuntimeConfigService);
    expect(config.apiBaseUrl).toBe(BASE);
    expect(config.androidDownloadUrl).toBeNull();
  });

  it('buildHttpParams skips empty values', () => {
    const p = buildHttpParams({ a: 1, b: '', c: null, d: undefined, e: false });
    expect(p.keys().sort()).toEqual(['a', 'e']);
  });

  it('subscription requests: list, approve, reject map to the right endpoints', () => {
    const svc = TestBed.inject(SubscriptionRequestsService);
    svc.list({ status: 'PENDING', page: 0, size: 20 }).subscribe();
    const list = http.expectOne((r) => r.url === `${BASE}/api/admin/subscription-requests`);
    expect(list.request.params.get('status')).toBe('PENDING');
    list.flush({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 });

    svc.approve('r1', { durationDays: 30, note: 'ok' }).subscribe();
    const approve = http.expectOne(`${BASE}/api/admin/subscription-requests/r1/approve`);
    expect(approve.request.method).toBe('POST');
    expect(approve.request.body).toEqual({ durationDays: 30, note: 'ok' });
    approve.flush({});

    svc.reject('r1').subscribe();
    const reject = http.expectOne(`${BASE}/api/admin/subscription-requests/r1/reject`);
    expect(reject.request.method).toBe('POST');
    reject.flush({});
  });

  it('redemption codes: create sends no-store and revoke has no body', () => {
    const svc = TestBed.inject(RedemptionCodesService);
    svc.create({ durationDays: 30, label: 'Launch' }).subscribe();
    const create = http.expectOne(`${BASE}/api/admin/redemption-codes`);
    expect(create.request.headers.get('Cache-Control')).toBe('no-store');
    expect(create.request.body).toEqual({ durationDays: 30, label: 'Launch' });
    create.flush({ code: 'X', details: {} });

    svc.revoke('c1').subscribe();
    const revoke = http.expectOne(`${BASE}/api/admin/redemption-codes/c1/revoke`);
    expect(revoke.request.method).toBe('POST');
    expect(revoke.request.body).toBeNull();
    revoke.flush({});
  });

  it('ai spend: read-only GET endpoints', () => {
    const svc = AiSpendServiceFactory();
    svc.overview().subscribe();
    http.expectOne(`${BASE}/api/admin/ai-spend/overview`).flush({});
    svc.reservations({ kind: 'OPEN', page: 0, size: 20 }).subscribe();
    const res = http.expectOne((r) => r.url === `${BASE}/api/admin/ai-spend/reservations`);
    expect(res.request.method).toBe('GET');
    expect(res.request.params.get('kind')).toBe('OPEN');
    res.flush({ items: [], page: 0, size: 20, totalItems: 0, totalPages: 0 });
  });

  it('app release sync posts exactly the contract fields', () => {
    const svc = TestBed.inject(AppReleaseService);
    svc
      .sync({ versionCode: 100, minimumSupportedVersionCode: 90, forceUpdate: false, sha256: null })
      .subscribe();
    const req = http.expectOne(`${BASE}/api/admin/app-updates/sync`);
    expect(req.request.method).toBe('POST');
    expect(Object.keys(req.request.body).sort()).toEqual([
      'forceUpdate',
      'minimumSupportedVersionCode',
      'sha256',
      'versionCode',
    ]);
    req.flush({});
  });
});

function AiSpendServiceFactory(): AiSpendService {
  return TestBed.inject(AiSpendService);
}
