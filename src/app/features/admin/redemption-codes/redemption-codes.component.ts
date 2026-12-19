import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RedemptionCodesService } from '../../../core/services/redemption-codes.service';
import { PageOf } from '../../../core/models/common.models';
import { CodeStatus, CodeView } from '../../../core/models/redemption.models';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-redemption-codes',
  standalone: true,
  imports: [FormsModule, PaginationComponent, SlicePipe],
  template: `
    <div class="page-header">
      <h1>Redemption Codes</h1>
      <button class="btn btn-primary" (click)="showForm.set(!showForm())">+ New code</button>
    </div>

    @if (showForm()) {
      <div class="panel" style="margin-bottom: var(--forma-space-5); max-width: 560px; gap: var(--forma-space-3);">
        <label style="display:flex; flex-direction:column; gap:4px;">
          <span class="stat-card__label">Duration (days, 1–1095)</span>
          <input type="number" min="1" max="1095" [(ngModel)]="durationDays" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px;">
          <span class="stat-card__label">Redeem before (optional)</span>
          <input type="datetime-local" [(ngModel)]="redeemBefore" />
        </label>
        <label style="display:flex; flex-direction:column; gap:4px;">
          <span class="stat-card__label">Label (optional, max 120)</span>
          <input type="text" maxlength="120" [(ngModel)]="label" />
        </label>
        <div><button class="btn btn-primary" [disabled]="creating()" (click)="create()">Generate code</button></div>
      </div>
    }

    <div class="panel" style="margin-bottom: var(--forma-space-5);">
      <div class="filter-bar">
        <label>
          Status
          <select [(ngModel)]="status">
            <option value="">All</option>
            <option value="ACTIVE">Active</option>
            <option value="EXPIRED">Expired</option>
            <option value="REDEEMED">Redeemed</option>
            <option value="REVOKED">Revoked</option>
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
          <p>Couldn't load redemption codes.</p>
          <button class="btn btn-secondary" (click)="load()">Try again</button>
        </div>
      } @else {
        @if (result(); as r) {
        @if (r.items.length) {
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Label</th><th>Days</th><th>Status</th><th>Redeem before</th><th>Created</th><th></th></tr></thead>
              <tbody>
                @for (c of r.items; track c.id) {
                  <tr>
                    <td>{{ c.label || '—' }}</td>
                    <td>{{ c.durationDays }}</td>
                    <td><span class="badge" [class.badge--success]="c.status === 'ACTIVE'" [class.badge--danger]="c.status === 'REVOKED'">{{ c.status }}</span></td>
                    <td>{{ c.redeemBefore ? (c.redeemBefore | slice:0:10) : '—' }}</td>
                    <td>{{ c.createdAt | slice:0:10 }}</td>
                    <td>
                      @if (c.status === 'ACTIVE') {
                        <button class="btn btn-ghost" (click)="confirmRevoke.set(c)">Revoke</button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <forma-pagination [page]="page()" [totalPages]="r.totalPages" [totalItems]="r.totalItems" (pageChange)="goToPage($event)" />
        } @else {
          <div class="empty-state">No codes match these filters.</div>
        }
        }
      }
    </div>

    @if (confirmRevoke(); as c) {
      <div class="panel" style="margin-top: var(--forma-space-5); max-width: 520px;">
        <p>Revoke code "{{ c.label || c.id }}"? This cannot be undone.</p>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-primary" (click)="revoke(c)">Yes, revoke</button>
          <button class="btn btn-ghost" (click)="confirmRevoke.set(null)">Cancel</button>
        </div>
      </div>
    }

    @if (rawCode(); as code) {
      <div role="dialog" aria-modal="true" aria-label="New redemption code"
           style="position:fixed; inset:0; background:rgba(0,0,0,.7); display:flex; align-items:center; justify-content:center; z-index:1000;">
        <div class="panel" style="max-width:520px; width:90%; gap: var(--forma-space-3);">
          <h2>Your new code</h2>
          <p>This is the only time the code is shown. Copy it now.</p>
          <input type="text" readonly [value]="code" (focus)="$any($event.target).select()" style="font-family:monospace;" />
          <div style="display:flex; gap:8px;">
            <button class="btn btn-primary" (click)="copy(code)">{{ copied() ? 'Copied' : 'Copy' }}</button>
            <button class="btn btn-ghost" (click)="dismissCode()">Done</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class RedemptionCodesComponent {
  private readonly service = inject(RedemptionCodesService);
  private readonly toast = inject(ToastService);

  protected status: CodeStatus | '' = '';
  protected readonly state = signal<LoadState>('loading');
  protected readonly result = signal<PageOf<CodeView> | null>(null);
  protected readonly page = signal(0);
  protected readonly size = 20;

  protected readonly showForm = signal(false);
  protected readonly creating = signal(false);
  protected durationDays: number | null = 30;
  protected redeemBefore = '';
  protected label = '';

  /** Held only while the dialog is open; cleared on dismiss. Never persisted. */
  protected readonly rawCode = signal<string | null>(null);
  protected readonly copied = signal(false);
  protected readonly confirmRevoke = signal<CodeView | null>(null);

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
    this.service.list({ status: this.status, page: this.page(), size: this.size }).subscribe({
      next: (res) => {
        this.result.set(res);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  create(): void {
    const days = this.durationDays;
    if (!days || days < 1 || days > 1095) {
      this.toast.error('Duration must be between 1 and 1095 days.');
      return;
    }
    this.creating.set(true);
    this.service
      .create({
        durationDays: days,
        ...(this.redeemBefore ? { redeemBefore: new Date(this.redeemBefore).toISOString() } : {}),
        ...(this.label.trim() ? { label: this.label.trim() } : {}),
      })
      .subscribe({
        next: (res) => {
          this.creating.set(false);
          this.rawCode.set(res.code);
          this.copied.set(false);
          this.showForm.set(false);
          this.label = '';
          this.redeemBefore = '';
          this.load();
        },
        error: (err) => {
          this.creating.set(false);
          this.toast.error(err?.error?.message || 'Could not create the code.');
        },
      });
  }

  async copy(code: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(code);
      this.copied.set(true);
    } catch {
      this.toast.error('Copy failed. Select the code and copy it manually.');
    }
  }

  dismissCode(): void {
    this.rawCode.set(null);
    this.copied.set(false);
  }

  revoke(c: CodeView): void {
    this.service.revoke(c.id).subscribe({
      next: () => {
        this.confirmRevoke.set(null);
        this.toast.success('Code revoked.');
        this.load();
      },
      error: (err) => this.toast.error(err?.error?.message || 'Could not revoke the code.'),
    });
  }
}
