import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { PageOf } from '../models/common.models';
import {
  CodeListFilters,
  CodeView,
  CreateCodeRequest,
  CreateCodeResponse,
} from '../models/redemption.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class RedemptionCodesService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);
  private get url(): string {
    return `${this.config.apiBaseUrl}/api/admin/redemption-codes`;
  }

  /** The raw code is returned once; no-store keeps it out of HTTP caches. */
  create(body: CreateCodeRequest): Observable<CreateCodeResponse> {
    const headers = new HttpHeaders({ 'Cache-Control': 'no-store' });
    return this.http.post<CreateCodeResponse>(this.url, body, { headers });
  }

  list(filters: CodeListFilters): Observable<PageOf<CodeView>> {
    return this.http.get<PageOf<CodeView>>(this.url, { params: buildHttpParams({ ...filters }) });
  }

  getById(id: string): Observable<CodeView> {
    return this.http.get<CodeView>(`${this.url}/${id}`);
  }

  revoke(id: string): Observable<CodeView> {
    return this.http.post<CodeView>(`${this.url}/${id}/revoke`, null);
  }
}
