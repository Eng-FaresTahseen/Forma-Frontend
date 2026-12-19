import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SubscriptionsService } from '../../../../core/services/subscriptions.service';
import { AdminSubscriptionDetailResponse } from '../../../../core/models/subscription.models';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-subscription-detail',
  standalone: true,
  imports: [RouterLink, SlicePipe],
  templateUrl: './subscription-detail.component.html',
})
export class SubscriptionDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly subscriptions = inject(SubscriptionsService);

  private readonly subscriptionId = this.route.snapshot.paramMap.get('subscriptionId')!;

  protected readonly state = signal<LoadState>('loading');
  protected readonly detail = signal<AdminSubscriptionDetailResponse | null>(null);

  constructor() {
    this.load();
  }

  load(): void {
    this.state.set('loading');
    this.subscriptions.getById(this.subscriptionId).subscribe({
      next: (res) => {
        this.detail.set(res);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }
}
