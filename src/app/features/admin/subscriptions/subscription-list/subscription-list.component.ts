import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SubscriptionsService } from '../../../../core/services/subscriptions.service';
import { PageOf } from '../../../../core/models/common.models';
import { AdminSubscriptionListItem } from '../../../../core/models/subscription.models';
import { PaginationComponent } from '../../../../shared/components/pagination/pagination.component';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-subscription-list',
  standalone: true,
  imports: [FormsModule, RouterLink, PaginationComponent, SlicePipe],
  templateUrl: './subscription-list.component.html',
})
export class SubscriptionListComponent {
  private readonly subscriptions = inject(SubscriptionsService);

  protected status = '';
  protected plan = '';
  protected q = '';

  protected readonly state = signal<LoadState>('loading');
  protected readonly result = signal<PageOf<AdminSubscriptionListItem> | null>(null);
  protected readonly page = signal(0);
  protected readonly size = 20;

  constructor() {
    this.load();
  }

  search(): void {
    this.page.set(0);
    this.load();
  }

  goToPage(page: number): void {
    this.page.set(page);
    this.load();
  }

  load(): void {
    this.state.set('loading');
    this.subscriptions
      .list({
        page: this.page(),
        size: this.size,
        status: this.status || undefined,
        plan: (this.plan as any) || undefined,
        q: this.q || undefined,
      })
      .subscribe({
        next: (res) => {
          this.result.set(res);
          this.state.set('ready');
        },
        error: () => this.state.set('error'),
      });
  }
}
