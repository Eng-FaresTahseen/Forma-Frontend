export type FaqCategory =
  | 'GENERAL'
  | 'ACCOUNT'
  | 'SUBSCRIPTION'
  | 'WORKOUT'
  | 'NUTRITION'
  | 'AI_COACH'
  | 'PRIVACY'
  | 'OTHER';

export interface AdminFaqView {
  id: string;
  question: string;
  answer: string;
  category: FaqCategory;
  displayOrder: number;
  active: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  updatedBy: string;
}

export interface FaqListFilters {
  active?: boolean;
  category?: FaqCategory;
  page?: number;
  size?: number;
}

export interface CreateFaqRequest {
  question: string;
  answer: string;
  category: FaqCategory;
  displayOrder: number;
  active: boolean;
}

export interface UpdateFaqRequest {
  question: string;
  answer: string;
  category: FaqCategory;
  displayOrder: number;
}
