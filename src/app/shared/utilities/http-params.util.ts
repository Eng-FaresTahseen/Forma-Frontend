import { HttpParams } from '@angular/common/http';

/**
 * Builds HttpParams from a plain filter object, skipping any key whose
 * value is null, undefined or an empty string. Booleans/numbers are
 * stringified. Keeps query-building consistent and terse across every
 * admin service (users, subscriptions, support, analytics, etc.).
 */
export function buildHttpParams(filters: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(filters as Record<string, unknown>)) {
    if (value === null || value === undefined || value === '') continue;
    params = params.set(key, String(value));
  }
  return params;
}
