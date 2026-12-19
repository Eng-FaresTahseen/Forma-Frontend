import { PlanCode, AdminRole } from './auth.models';

export type SubscriptionState = 'ACTIVE' | 'EXPIRED' | 'NONE';

export interface AdminUserListItem {
  id: string;
  publicId: string;
  name: string;
  email: string;
  role: AdminRole;
  plan: PlanCode;
  subscriptionState: SubscriptionState;
  subscriptionExpiresAt: string | null;
  createdAt: string;
}

export interface UsersListFilters {
  page?: number;
  size?: number;
  q?: string;
  plan?: PlanCode;
  subscription?: SubscriptionState;
  role?: AdminRole;
  registeredFrom?: string;
  registeredTo?: string;
  sort?: string;
  dir?: 'ASC' | 'DESC';
}

export type SubscriptionAuditAction = 'ACTIVATE' | 'EXTEND' | 'DEACTIVATE';

export interface AdminAuditView {
  id: string;
  userId: string;
  actorId: string;
  action: SubscriptionAuditAction;
  termId?: string | null;
  billingInterval?: BillingInterval | null;
  previousPlan: PlanCode;
  previousExpiresAt: string | null;
  newPlan: PlanCode;
  newExpiresAt: string | null;
  requestId: string | null;
  note: string | null;
  priceAmount?: number;
  priceCurrency?: string;
  createdAt: string;
}

export interface AdminUserDetailResponse {
  user: AdminUserListItem;
  recentSubscriptionChanges: AdminAuditView[];
}

export interface AdminFeatureUsage {
  totalUsed: number;
  usersWhoUsedIt: number;
}

export interface AdminAiStatRowLite {
  key: string;
  attempts: number;
  successfulAttempts: number;
  failedAttempts: number;
}

export interface AdminUserUsageResponse {
  userId: string;
  range: { from: string; to: string; days: number };
  ai: {
    attempts: number;
    successfulAttempts: number;
    failedAttempts: number;
    textAttempts: number;
    visionAttempts: number;
    providerRateLimitedAttempts: number;
    distinctUsers: number;
  };
  inputTokens: number;
  outputTokens: number;
  avgLatencyMs: number;
  aiByFeature: AdminAiStatRowLite[];
  coachMessages: AdminFeatureUsage;
  foodImageAnalyses: AdminFeatureUsage;
  notes: string[];
}

// --- Subscription action on a user (ACTIVATE / EXTEND / DEACTIVATE) ---

export interface UserSubscriptionActionRequest {
  action: SubscriptionAuditAction;
  expiresAt?: string | null;
  durationDays?: number | null;
  note?: string;
  expectedExpiresAt?: string | null;
}

export interface UserSubscriptionActionResponse {
  user: AdminUserListItem;
}

// --- Term-based activation / plan change ---

export type BillingInterval = 'MONTHLY' | 'ANNUAL';

export interface ActivateTermRequest {
  planCode: PlanCode;
  billingInterval: BillingInterval;
  note?: string;
}

export interface ChangePlanRequest {
  planCode: PlanCode;
  billingInterval: BillingInterval;
  note?: string;
}

export interface TermChangeView {
  user: AdminUserListItem;
  termId: string;
  plan: PlanCode;
  billingInterval: BillingInterval;
  periodStart: string;
  periodEnd: string;
  priceAmount: number;
  priceCurrency: string;
  extended: boolean;
  replacedPrevious: boolean;
}
