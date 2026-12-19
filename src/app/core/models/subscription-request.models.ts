import { PlanCode } from './auth.models';

export type SubscriptionRequestStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | string;

export interface AdminRequestUser {
  id: string;
  publicId: string;
  name: string;
  email: string;
  plan: PlanCode;
  subscriptionState: string;
  subscriptionExpiresAt: string | null;
}

export interface AdminRequestView {
  id: string;
  status: SubscriptionRequestStatus;
  requestedPlan: PlanCode;
  message: string | null;
  createdAt: string;
  updatedAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
  decisionNote: string | null;
  grantedUntil: string | null;
  user: AdminRequestUser;
}

export interface SubscriptionRequestFilters {
  status?: string;
  userId?: string;
  page?: number;
  size?: number;
}

/** Exactly one of durationDays / expiresAt must be sent. */
export interface ApproveRequestBody {
  durationDays?: number;
  expiresAt?: string;
  note?: string;
}

export interface RejectRequestBody {
  note?: string;
}
