import { DateRange } from './common.models';

export interface DashboardUsersSummary {
  total: number;
  free: number;
  premiumActive: number;
  premiumExpired: number;
  premiumWithoutExpiry: number;
  premiumExpiringIn7Days: number;
  admins: number;
  registeredInRange: number;
}

export interface DashboardAiSummary {
  attempts: number;
  successfulAttempts: number;
  failedAttempts: number;
  textAttempts: number;
  visionAttempts: number;
  providerRateLimitedAttempts: number;
  distinctUsers: number;
}

export interface DashboardFeatureUsage {
  totalUsed: number;
  usersWhoUsedIt: number;
}

export interface DashboardSummary {
  generatedAt: string;
  range: DateRange;
  users: DashboardUsersSummary;
  ai: DashboardAiSummary;
  coachMessages: DashboardFeatureUsage;
  foodImageAnalyses: DashboardFeatureUsage;
  pendingSubscriptionRequests: number;
  notAvailable: string[];
}
