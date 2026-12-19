import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AnalyticsService } from '../../../core/services/analytics.service';
import {
  AiAnalyticsResponse,
  RegistrationGranularity,
  RegistrationsAnalyticsResponse,
} from '../../../core/models/analytics.models';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-analytics',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './analytics.component.html',
})
export class AnalyticsComponent {
  private readonly analytics = inject(AnalyticsService);

  // --- filters (bound via ngModel) ---
  protected from = '';
  protected to = '';
  protected provider = '';
  protected granularity: RegistrationGranularity = 'day';

  protected readonly aiState = signal<LoadState>('loading');
  protected readonly ai = signal<AiAnalyticsResponse | null>(null);

  protected readonly regState = signal<LoadState>('loading');
  protected readonly registrations = signal<RegistrationsAnalyticsResponse | null>(null);

  /** Scales each registration bucket to a 0–100% bar height for the CSS chart. */
  protected readonly regBars = computed(() => {
    const points = this.registrations()?.points ?? [];
    const max = Math.max(1, ...points.map((p) => p.registrations));
    return points.map((p) => ({
      ...p,
      heightPct: Math.round((p.registrations / max) * 100),
    }));
  });

  constructor() {
    this.applyFilters();
  }

  applyFilters(): void {
    this.loadAi();
    this.loadRegistrations();
  }

  private loadAi(): void {
    this.aiState.set('loading');
    this.analytics
      .getAiAnalytics({
        from: this.from || undefined,
        to: this.to || undefined,
        provider: this.provider || undefined,
      })
      .subscribe({
        next: (res) => {
          this.ai.set(res);
          this.aiState.set('ready');
        },
        error: () => this.aiState.set('error'),
      });
  }

  private loadRegistrations(): void {
    this.regState.set('loading');
    this.analytics
      .getRegistrations({
        from: this.from || undefined,
        to: this.to || undefined,
        granularity: this.granularity,
      })
      .subscribe({
        next: (res) => {
          this.registrations.set(res);
          this.regState.set('ready');
        },
        error: () => this.regState.set('error'),
      });
  }
}
