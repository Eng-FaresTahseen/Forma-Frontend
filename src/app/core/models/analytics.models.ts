import { DateRange } from './common.models';

export interface AiStatRow {
  key: string;
  key2: string | null;
  attempts: number;
  successfulAttempts: number;
  failedAttempts: number;
  inputTokens: number;
  outputTokens: number;
  avgLatencyMs: number;
  avgSuccessLatencyMs: number;
}

export interface AiAnalyticsFilters {
  from?: string;
  to?: string;
  provider?: string;
  model?: string;
  plan?: string;
  feature?: string;
  capability?: string;
  success?: boolean;
  failureKind?: string;
}

export interface AiAnalyticsResponse {
  range: DateRange;
  filters: AiAnalyticsFilters;
  totals: AiStatRow;
  byProvider: AiStatRow[];
  byModel: AiStatRow[];
  byPlan: AiStatRow[];
  byFeature: AiStatRow[];
  byCapability: AiStatRow[];
  byFailureKind: AiStatRow[];
  daily: AiStatRow[];
  notes: string[];
}

export type RegistrationGranularity = 'day' | 'week' | 'month';

export interface RegistrationPoint {
  bucketStart: string;
  registrations: number;
}

export interface RegistrationsAnalyticsFilters {
  from?: string;
  to?: string;
  granularity?: RegistrationGranularity;
}

export interface RegistrationsAnalyticsResponse {
  range: DateRange;
  granularity: RegistrationGranularity;
  total: number;
  points: RegistrationPoint[];
}
