import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { UsersService } from '../../../../core/services/users.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import {
  AdminUserDetailResponse,
  AdminUserUsageResponse,
  BillingInterval,
  SubscriptionAuditAction,
} from '../../../../core/models/user.models';
import { PlanCode } from '../../../../core/models/auth.models';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-user-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, SlicePipe],
  templateUrl: './user-detail.component.html',
})
export class UserDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly users = inject(UsersService);
  private readonly toast = inject(ToastService);

  private readonly userId = this.route.snapshot.paramMap.get('userId')!;

  protected readonly state = signal<LoadState>('loading');
  protected readonly detail = signal<AdminUserDetailResponse | null>(null);

  protected readonly usageState = signal<LoadState>('loading');
  protected readonly usage = signal<AdminUserUsageResponse | null>(null);

  // --- ACTIVATE / EXTEND / DEACTIVATE form ---
  protected action: SubscriptionAuditAction = 'ACTIVATE';
  protected durationDays: number | null = 30;
  protected expiresAt = '';
  protected note = '';
  protected readonly confirmingAction = signal(false);
  protected readonly submittingAction = signal(false);

  // --- activate-term / change-plan form ---
  protected termMode: 'activate-term' | 'change-plan' = 'activate-term';
  protected termPlan: PlanCode = 'PRO';
  protected termInterval: BillingInterval = 'MONTHLY';
  protected termNote = '';
  protected readonly confirmingTerm = signal(false);
  protected readonly submittingTerm = signal(false);

  constructor() {
    this.load();
    this.loadUsage();
  }

  load(): void {
    this.state.set('loading');
    this.users.getById(this.userId).subscribe({
      next: (res) => {
        this.detail.set(res);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  loadUsage(days = 30): void {
    this.usageState.set('loading');
    this.users.getUsage(this.userId, days).subscribe({
      next: (res) => {
        this.usage.set(res);
        this.usageState.set('ready');
      },
      error: () => this.usageState.set('error'),
    });
  }

  requestActionConfirm(): void {
    if (this.action !== 'DEACTIVATE' && !this.durationDays && !this.expiresAt) {
      this.toast.error('Provide either a duration or an expiry date.');
      return;
    }
    this.confirmingAction.set(true);
  }

  cancelActionConfirm(): void {
    this.confirmingAction.set(false);
  }

  confirmAction(): void {
    this.submittingAction.set(true);
    this.users
      .updateSubscription(this.userId, {
        action: this.action,
        durationDays: this.action === 'DEACTIVATE' ? null : this.durationDays || null,
        expiresAt: this.action === 'DEACTIVATE' ? null : this.expiresAt || null,
        note: this.note || undefined,
      })
      .subscribe({
        next: () => {
          this.toast.success(`Subscription ${this.action.toLowerCase()}d.`);
          this.confirmingAction.set(false);
          this.submittingAction.set(false);
          this.note = '';
          this.load();
        },
        error: (err) => {
          this.toast.error(err?.error?.message || 'Could not update the subscription.');
          this.submittingAction.set(false);
        },
      });
  }

  requestTermConfirm(): void {
    this.confirmingTerm.set(true);
  }

  cancelTermConfirm(): void {
    this.confirmingTerm.set(false);
  }

  confirmTerm(): void {
    this.submittingTerm.set(true);
    const request = {
      planCode: this.termPlan,
      billingInterval: this.termInterval,
      note: this.termNote || undefined,
    };
    const call$ =
      this.termMode === 'activate-term'
        ? this.users.activateTerm(this.userId, request)
        : this.users.changePlan(this.userId, request);

    call$.subscribe({
      next: () => {
        this.toast.success('Plan updated.');
        this.confirmingTerm.set(false);
        this.submittingTerm.set(false);
        this.termNote = '';
        this.load();
      },
      error: (err) => {
        this.toast.error(err?.error?.message || 'Could not update the plan.');
        this.submittingTerm.set(false);
      },
    });
  }
}
