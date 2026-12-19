import { PlanCode } from './auth.models';
import { AdminUserListItem, BillingInterval } from './user.models';

export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELED' | string;
export type SubscriptionSource = 'ADMIN' | 'USER' | 'CODE' | string;

export interface AdminSubscriptionListItem {
  id: string;
  userId: string;
  user: AdminUserListItem;
  plan: PlanCode;
  billingInterval: BillingInterval;
  status: SubscriptionStatus;
  source: SubscriptionSource;
  startedAt: string;
  periodStart: string;
  periodEnd: string;
  activatedAt: string | null;
  canceledAt: string | null;
  priceAmount: number;
  priceCurrency: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionsListFilters {
  status?: string;
  plan?: PlanCode;
  userId?: string;
  q?: string;
  page?: number;
  size?: number;
}

export interface AdminSubscriptionDetailResponse {
  subscription: AdminSubscriptionListItem;
  audit: Array<{
    id: string;
    userId: string;
    actorId: string;
    action: string;
    termId: string | null;
    billingInterval: BillingInterval | null;
    previousPlan: PlanCode;
    previousExpiresAt: string | null;
    newPlan: PlanCode;
    newExpiresAt: string | null;
    priceAmount: number;
    priceCurrency: string;
    requestId: string | null;
    note: string | null;
    createdAt: string;
  }>;
}
