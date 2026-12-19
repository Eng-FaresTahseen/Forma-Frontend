import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiSpendService } from '../../../core/services/ai-spend.service';
import { PageOf } from '../../../core/models/common.models';
import {
  AiSpendOverview,
  ReservationKind,
  ReservationView,
  ScopeState,
} from '../../../core/models/ai-spend.models';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-ai-spend',
  standalone: true,
  imports: [FormsModule, PaginationComponent, SlicePipe],
  template: `
    <div class="page-header"><h1>AI Spending</h1></div>

    @if (overviewState() === 'loading') {
      <div class="skeleton-row"></div>
    } @else if (overviewState() === 'error') {
      <div class="error-state">
        <p>Couldn't load the spending overview.</p>
        <button class="btn btn-secondary" (click)="loadOverview()">Try again</button>
      </div>
    } @else {
    @if (overview(); as o) {
      <div class="panel" style="margin-bottom: var(--forma-space-5);">
        <p>
          Mode: <strong>{{ o.mode }}</strong> · Timezone: {{ o.timezone }} · Open reservations:
          <strong>{{ o.openReservations }}</strong> · Warn at {{ o.warnPercents.join('%, ') }}%
        </p>
        @if (!o.overallCeilingsConfigured) { <p><small>Overall ceilings are not configured.</small></p> }
        @if (o.note) { <p><small>{{ o.note }}</small></p> }
      </div>

      @for (group of groups(o); track group.title) {
        <div class="panel" style="margin-bottom: var(--forma-space-5);">
          <h2>{{ group.title }}</h2>
          @if (group.rows.length) {
            <div class="table-wrap">
              <table class="data-table">
                <thead><tr><th>Scope</th><th>State</th><th>Ceiling</th><th>Committed</th><th>Remaining</th><th>Used %</th><th>Overrun</th><th>Unknown cost</th><th>Denied</th></tr></thead>
                <tbody>
                  @for (s of group.rows; track s.scope) {
                    <tr>
                      <td>{{ s.scope }}</td>
                      <td><span class="badge">{{ s.state }}</span></td>
                      <td>{{ usd(s.ceilingUsd) }}</td>
                      <td>{{ usd(s.committedUsd) }}</td>
                      <td>{{ usd(s.remainingUsd) }}</td>
                      <td>{{ s.percentUsed ?? '—' }}</td>
                      <td>{{ usd(s.overrunUsd) }}</td>
                      <td>{{ s.unknownCostCount }}</td>
                      <td>{{ s.deniedCount }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <div class="empty-state">No data for this period.</div>
          }
        </div>
      }
    }
    }

    <div class="panel" style="margin-bottom: var(--forma-space-5);">
      <h2>Period history</h2>
      <div class="filter-bar">
        <label>Scope
          <select [(ngModel)]="scope">
            <option value="">All</option><option value="ALL">ALL</option><option value="GROQ">GROQ</option>
            <option value="OPENROUTER">OPENROUTER</option><option value="GEMINI">GEMINI</option>
          </select>
        </label>
        <label>Period
          <select [(ngModel)]="periodType">
            <option value="">All</option><option value="DAILY">Daily</option><option value="MONTHLY">Monthly</option>
          </select>
        </label>
        <button class="btn btn-primary" (click)="searchPeriods()">Search</button>
      </div>
      @if (periodsState() === 'loading') {
        <div class="skeleton-row"></div>
      } @else if (periodsState() === 'error') {
        <div class="error-state"><p>Couldn't load periods.</p><button class="btn btn-secondary" (click)="loadPeriods()">Try again</button></div>
      } @else {
      @if (periods(); as p) {
        @if (p.items.length) {
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Scope</th><th>Type</th><th>Start</th><th>State</th><th>Ceiling</th><th>Committed</th><th>Used %</th></tr></thead>
              <tbody>
                @for (s of p.items; track s.scope + s.periodType + s.periodStart) {
                  <tr>
                    <td>{{ s.scope }}</td><td>{{ s.periodType }}</td><td>{{ s.periodStart }}</td>
                    <td><span class="badge">{{ s.state }}</span></td>
                    <td>{{ usd(s.ceilingUsd) }}</td><td>{{ usd(s.committedUsd) }}</td><td>{{ s.percentUsed ?? '—' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <forma-pagination [page]="periodsPage()" [totalPages]="p.totalPages" [totalItems]="p.totalItems" (pageChange)="periodsGo($event)" />
        } @else { <div class="empty-state">No periods found.</div> }
      }
      }
    </div>

    <div class="panel">
      <h2>Reservations</h2>
      <div class="filter-bar">
        <label>Kind
          <select [(ngModel)]="kind">
            <option value="">All</option><option value="OPEN">Open</option>
            <option value="UNKNOWN_COST">Unknown cost</option><option value="OVERRUN">Overrun</option>
          </select>
        </label>
        <button class="btn btn-primary" (click)="searchReservations()">Search</button>
      </div>
      @if (resState() === 'loading') {
        <div class="skeleton-row"></div>
      } @else if (resState() === 'error') {
        <div class="error-state"><p>Couldn't load reservations.</p><button class="btn btn-secondary" (click)="loadReservations()">Try again</button></div>
      } @else {
      @if (reservations(); as r) {
        @if (r.items.length) {
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Provider</th><th>Model</th><th>Status</th><th>Reserved</th><th>Actual</th><th>Overrun</th><th>Unknown</th><th>Created</th></tr></thead>
              <tbody>
                @for (x of r.items; track x.id) {
                  <tr>
                    <td>{{ x.provider }}</td><td>{{ x.model }}</td><td><span class="badge">{{ x.status }}</span></td>
                    <td>{{ usd(x.reservedUsd) }}</td><td>{{ usd(x.actualUsd) }}</td><td>{{ usd(x.overrunUsd) }}</td>
                    <td>{{ x.unknownCost ? 'Yes' : 'No' }}</td><td>{{ x.createdAt | slice:0:16 }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <forma-pagination [page]="resPage()" [totalPages]="r.totalPages" [totalItems]="r.totalItems" (pageChange)="resGo($event)" />
        } @else { <div class="empty-state">No reservations found.</div> }
      }
      }
    </div>
  `,
})
export class AiSpendComponent {
  private readonly service = inject(AiSpendService);

  protected readonly overviewState = signal<LoadState>('loading');
  protected readonly overview = signal<AiSpendOverview | null>(null);

  protected scope = '';
  protected periodType = '';
  protected readonly periodsState = signal<LoadState>('loading');
  protected readonly periods = signal<PageOf<ScopeState> | null>(null);
  protected readonly periodsPage = signal(0);

  protected kind: ReservationKind | '' = '';
  protected readonly resState = signal<LoadState>('loading');
  protected readonly reservations = signal<PageOf<ReservationView> | null>(null);
  protected readonly resPage = signal(0);

  constructor() {
    this.loadOverview();
    this.loadPeriods();
    this.loadReservations();
  }

  groups(o: AiSpendOverview): Array<{ title: string; rows: ScopeState[] }> {
    return [
      { title: `Today (${o.dailyPeriodStart})`, rows: o.daily },
      { title: `This month (${o.monthlyPeriodStart})`, rows: o.monthly },
    ];
  }

  usd(v: number | null | undefined): string {
    return v === null || v === undefined ? '—' : `$${v.toFixed(4)}`;
  }

  loadOverview(): void {
    this.overviewState.set('loading');
    this.service.overview().subscribe({
      next: (o) => {
        this.overview.set(o);
        this.overviewState.set('ready');
      },
      error: () => this.overviewState.set('error'),
    });
  }

  searchPeriods(): void {
    this.periodsPage.set(0);
    this.loadPeriods();
  }
  periodsGo(p: number): void {
    this.periodsPage.set(p);
    this.loadPeriods();
  }
  loadPeriods(): void {
    this.periodsState.set('loading');
    this.service
      .periods({
        scope: this.scope as never,
        periodType: this.periodType as never,
        page: this.periodsPage(),
        size: 20,
      })
      .subscribe({
        next: (p) => {
          this.periods.set(p);
          this.periodsState.set('ready');
        },
        error: () => this.periodsState.set('error'),
      });
  }

  searchReservations(): void {
    this.resPage.set(0);
    this.loadReservations();
  }
  resGo(p: number): void {
    this.resPage.set(p);
    this.loadReservations();
  }
  loadReservations(): void {
    this.resState.set('loading');
    this.service.reservations({ kind: this.kind, page: this.resPage(), size: 20 }).subscribe({
      next: (r) => {
        this.reservations.set(r);
        this.resState.set('ready');
      },
      error: () => this.resState.set('error'),
    });
  }
}
