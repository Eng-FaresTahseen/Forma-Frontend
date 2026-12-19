import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SubscriptionRequestsService } from '../../../core/services/subscription-requests.service';
import { PageOf } from '../../../core/models/common.models';
import { AdminRequestView } from '../../../core/models/subscription-request.models';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

type LoadState = 'loading' | 'ready' | 'error';
type Mode = 'approve' | 'reject';

@Component({
  selector: 'forma-admin-subscription-requests',
  standalone: true,
  imports: [FormsModule, PaginationComponent, SlicePipe],
  template: `
    <div class="page-header"><h1>Subscription Requests</h1></div>

    <div class="panel" style="margin-bottom: var(--forma-space-5);">
      <div class="filter-bar">
        <label>
          Status
          <select [(ngModel)]="status">
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </label>
        <button class="btn btn-primary" (click)="search()">Search</button>
      </div>
    </div>

    <div class="panel">
      @if (state() === 'loading') {
        <div class="skeleton-row"></div>
      } @else if (state() === 'error') {
        <div class="error-state">
          <p>Couldn't load subscription requests.</p>
          <button class="btn btn-secondary" (click)="load()">Try again</button>
        </div>
      } @else {
        @if (result(); as r) {
        @if (r.items.length) {
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr><th>User</th><th>Requested plan</th><th>Status</th><th>Message</th><th>Created</th><th></th></tr>
              </thead>
              <tbody>
                @for (req of r.items; track req.id) {
                  <tr>
                    <td>{{ req.user.name }}<br /><small>{{ req.user.email }}</small></td>
                    <td>{{ req.requestedPlan }}</td>
                    <td><span class="badge" [class.badge--success]="req.status === 'APPROVED'" [class.badge--danger]="req.status === 'REJECTED'">{{ req.status }}</span></td>
                    <td>{{ req.message || '—' }}</td>
                    <td>{{ req.createdAt | slice:0:10 }}</td>
                    <td style="display:flex; gap:6px;">
                      @if (req.status === 'PENDING') {
                        <button class="btn btn-ghost" (click)="open(req, 'approve')">Approve</button>
                        <button class="btn btn-ghost" (click)="open(req, 'reject')">Reject</button>
                      } @else {
                        <small>{{ req.decisionNote || '' }}</small>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <forma-pagination [page]="page()" [totalPages]="r.totalPages" [totalItems]="r.totalItems" (pageChange)="goToPage($event)" />
        } @else {
          <div class="empty-state">No requests match these filters.</div>
        }
        }
      }
    </div>

    @if (selected(); as req) {
      <div class="panel" style="margin-top: var(--forma-space-5); max-width: 560px; gap: var(--forma-space-3);">
        <h2>{{ mode() === 'approve' ? 'Approve' : 'Reject' }} request from {{ req.user.name }}</h2>
        @if (mode() === 'approve') {
          <label style="display:flex; flex-direction:column; gap:4px;">
            <span class="stat-card__label">Duration (days)</span>
            <input type="number" min="1" [(ngModel)]="durationDays" [disabled]="!!expiresAt" />
          </label>
          <label style="display:flex; flex-direction:column; gap:4px;">
            <span class="stat-card__label">Or expiry date/time (UTC)</span>
            <input type="datetime-local" [(ngModel)]="expiresAt" />
          </label>
          <small>Send exactly one: either a duration or an expiry date.</small>
        }
        <label style="display:flex; flex-direction:column; gap:4px;">
          <span class="stat-card__label">Note</span>
          <input type="text" [(ngModel)]="note" />
        </label>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary" [disabled]="busy()" (click)="confirm()">Confirm {{ mode() }}</button>
          <button class="btn btn-ghost" (click)="close()">Cancel</button>
        </div>
      </div>
    }
  `,
})
export class SubscriptionRequestsComponent {
  private readonly service = inject(SubscriptionRequestsService);
  private readonly toast = inject(ToastService);

  protected status = '';
  protected readonly state = signal<LoadState>('loading');
  protected readonly result = signal<PageOf<AdminRequestView> | null>(null);
  protected readonly page = signal(0);
  protected readonly size = 20;

  protected readonly selected = signal<AdminRequestView | null>(null);
  protected readonly mode = signal<Mode>('approve');
  protected readonly busy = signal(false);
  protected durationDays: number | null = 30;
  protected expiresAt = '';
  protected note = '';

  constructor() {
    this.load();
  }

  search(): void {
    this.page.set(0);
    this.load();
  }

  goToPage(p: number): void {
    this.page.set(p);
    this.load();
  }

  load(): void {
    this.state.set('loading');
    this.service
      .list({ status: this.status || undefined, page: this.page(), size: this.size })
      .subscribe({
        next: (res) => {
          this.result.set(res);
          this.state.set('ready');
        },
        error: () => this.state.set('error'),
      });
  }

  open(req: AdminRequestView, mode: Mode): void {
    this.selected.set(req);
    this.mode.set(mode);
    this.durationDays = 30;
    this.expiresAt = '';
    this.note = '';
  }

  close(): void {
    this.selected.set(null);
  }

  confirm(): void {
    const req = this.selected();
    if (!req) return;
    const note = this.note.trim() || undefined;

    let call;
    if (this.mode() === 'approve') {
      const hasDate = !!this.expiresAt;
      const hasDays = !!this.durationDays && !hasDate;
      if (!hasDate && !hasDays) {
        this.toast.error('Provide either a duration or an expiry date.');
        return;
      }
      call = this.service.approve(req.id, {
        ...(hasDate
          ? { expiresAt: new Date(this.expiresAt).toISOString() }
          : { durationDays: this.durationDays! }),
        note,
      });
    } else {
      call = this.service.reject(req.id, note ? { note } : undefined);
    }

    this.busy.set(true);
    call.subscribe({
      next: () => {
        this.busy.set(false);
        this.toast.success(this.mode() === 'approve' ? 'Request approved.' : 'Request rejected.');
        this.close();
        this.load();
      },
      error: (err) => {
        this.busy.set(false);
        this.toast.error(err?.error?.message || 'Could not process this request.');
      },
    });
  }
}
