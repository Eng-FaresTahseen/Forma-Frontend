import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { TicketDetailComponent } from './ticket-detail.component';
import { RuntimeConfigService } from '../../../../core/services/runtime-config.service';

const BASE = 'https://api.test';
const TICKET_ID = 't-1';

describe('TicketDetailComponent — internal notes vs. customer messages', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TicketDetailComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: convertToParamMap({ ticketId: TICKET_ID }) },
          },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    const config = TestBed.inject(RuntimeConfigService);
    const loading = config.load();
    http.expectOne('/runtime-config.json').flush({ apiBaseUrl: BASE, androidDownloadUrl: '' });
    await loading;
  });

  afterEach(() => http.verify());

  function createAndFlushInitial() {
    const fixture = TestBed.createComponent(TicketDetailComponent);
    fixture.detectChanges();

    http.expectOne(`${BASE}/api/admin/support/tickets/${TICKET_ID}/read`).flush({});
    http.expectOne((r) => r.url === `${BASE}/api/admin/users` && r.method === 'GET').flush({
      items: [],
      page: 0,
      size: 100,
      totalItems: 0,
      totalPages: 0,
    });
    http
      .expectOne(`${BASE}/api/admin/support/tickets/${TICKET_ID}`)
      .flush({
        ticket: {
          id: TICKET_ID,
          subject: 'Cannot log in',
          category: 'ACCOUNT',
          status: 'OPEN',
          createdAt: '2026-01-01T00:00:00Z',
          updatedAt: '2026-01-01T00:00:00Z',
          lastActivityAt: '2026-01-01T00:00:00Z',
          closedAt: null,
          lastUserMessageAt: '2026-01-01T00:00:00Z',
          lastAdminMessageAt: null,
          assignedAdminId: null,
          assignedAdminName: null,
          unreadByAdmin: false,
          awaitingAdminResponse: true,
          requester: {
            id: 'u1',
            publicId: 'p1',
            name: 'User One',
            email: 'user@example.com',
            accountCreatedAt: '2025-01-01T00:00:00Z',
          },
        },
        recentEvents: [],
      });

    const messagesReq = http.expectOne((r) =>
      r.url === `${BASE}/api/admin/support/tickets/${TICKET_ID}/messages`
    );
    messagesReq.flush({
      items: [
        {
          id: 'm1',
          authorSide: 'USER',
          authorUserId: 'u1',
          body: 'I cannot log in to my account.',
          createdAt: '2026-01-01T00:05:00Z',
        },
      ],
      page: 0,
      size: 50,
      totalItems: 1,
      totalPages: 1,
    });

    const notesReq = http.expectOne((r) =>
      r.url === `${BASE}/api/admin/support/tickets/${TICKET_ID}/notes`
    );
    notesReq.flush({
      items: [
        {
          id: 'n1',
          authorAdminId: 'admin1',
          body: 'Checked account: password reset email bounced, escalate to eng.',
          createdAt: '2026-01-01T00:06:00Z',
        },
      ],
      page: 0,
      size: 50,
      totalItems: 1,
      totalPages: 1,
    });

    fixture.detectChanges();
    return fixture;
  }

  it('fetches customer messages and internal notes from two distinct, non-interchangeable endpoints', () => {
    createAndFlushInitial();
    // The expectOne calls above already assert the endpoints are distinct
    // (.../messages vs .../notes) and that no note data was requested from
    // the messages endpoint or vice versa.
  });

  it('never renders internal-note text inside the customer conversation panel, and marks notes as admin-only', () => {
    const fixture = createAndFlushInitial();
    const html: string = fixture.nativeElement.innerHTML;

    const conversationStart = html.indexOf('Conversation');
    const notesStart = html.indexOf('Internal notes');
    expect(conversationStart).toBeGreaterThan(-1);
    expect(notesStart).toBeGreaterThan(-1);

    const conversationSection = html.slice(conversationStart, notesStart);
    const notesSection = html.slice(notesStart);

    // The customer message appears only in the conversation section.
    expect(conversationSection).toContain('I cannot log in to my account.');
    expect(notesSection).not.toContain('I cannot log in to my account.');

    // The internal note appears only in the notes section, labeled admin-only.
    expect(notesSection).toContain('escalate to eng');
    expect(conversationSection).not.toContain('escalate to eng');
    expect(html).toContain('admins only — never visible to the customer');
  });
});
