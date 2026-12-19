export type CodeStatus = 'ACTIVE' | 'EXPIRED' | 'REDEEMED' | 'REVOKED';

export interface CodeView {
  id: string;
  label: string | null;
  durationDays: number;
  redeemBefore: string | null;
  status: CodeStatus;
  createdAt: string;
  createdBy: string;
  redeemedAt: string | null;
  redeemedBy: string | null;
  revokedAt: string | null;
  revokedBy: string | null;
}

export interface CreateCodeRequest {
  durationDays: number;
  redeemBefore?: string;
  label?: string;
}

export interface CreateCodeResponse {
  /** Raw code: returned by the backend exactly once. Never persist it. */
  code: string;
  details: CodeView;
}

export interface CodeListFilters {
  status?: CodeStatus | '';
  page?: number;
  size?: number;
}
