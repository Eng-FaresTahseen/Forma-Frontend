import { Component, inject, signal } from '@angular/core';
import { DashboardService } from '../../../core/services/dashboard.service';
import { DashboardSummary } from '../../../core/models/dashboard.models';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-dashboard',
  standalone: true,
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  private readonly dashboard = inject(DashboardService);

  protected readonly state = signal<LoadState>('loading');
  protected readonly summary = signal<DashboardSummary | null>(null);
  protected readonly days = signal(30);

  constructor() {
    this.load();
  }

  load(): void {
    this.state.set('loading');
    this.dashboard.getSummary(this.days()).subscribe({
      next: (res) => {
        this.summary.set(res);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  setRange(days: number): void {
    this.days.set(days);
    this.load();
  }
}
