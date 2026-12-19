export interface PageOf<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
  sort?: string;
  dir?: 'ASC' | 'DESC';
}

export interface DateRange {
  from: string;
  to: string;
  days: number;
}

export interface ApiErrorBody {
  status: number;
  error: string;
  message: string;
}

/** Normalized shape the app works with internally, regardless of failure origin. */
export interface AppError {
  status: number;
  code: string;
  message: string;
}
