export type SpendScope = 'ALL' | 'GROQ' | 'OPENROUTER' | 'GEMINI';
export type SpendPeriodType = 'DAILY' | 'MONTHLY';
export type ReservationKind = 'ALL' | 'OPEN' | 'UNKNOWN_COST' | 'OVERRUN';

export interface ScopeState {
  scope: SpendScope | string;
  periodType: SpendPeriodType | string;
  periodStart: string;
  ceilingUsd: number | null;
  reservedUsd: number;
  settledUsd: number;
  committedUsd: number;
  remainingUsd: number | null;
  percentUsed: number | null;
  state: string;
  warnLevel: number;
  overrunUsd: number;
  unknownCostCount: number;
  deniedCount: number;
  firstHardStopAt: string | null;
}

export interface AiSpendOverview {
  mode: string;
  timezone: string;
  overallCeilingsConfigured: boolean;
  warnPercents: number[];
  generatedAt: string;
  dailyPeriodStart: string;
  monthlyPeriodStart: string;
  daily: ScopeState[];
  monthly: ScopeState[];
  openReservations: number;
  note: string | null;
}

export interface ReservationView {
  id: string;
  operationId: string;
  attemptSeq: number;
  provider: string;
  model: string;
  status: string;
  reservedUsd: number;
  actualUsd: number | null;
  overrunUsd: number;
  unknownCost: boolean;
  resolution: string | null;
  createdAt: string;
  expiresAt: string;
  settledAt: string | null;
}

export interface PeriodsFilters {
  scope?: SpendScope | '';
  periodType?: SpendPeriodType | '';
  page?: number;
  size?: number;
}

export interface ReservationsFilters {
  kind?: ReservationKind | '';
  page?: number;
  size?: number;
}
