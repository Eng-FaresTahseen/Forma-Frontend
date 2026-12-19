import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { PageOf } from '../models/common.models';
import {
  AdminFaqView,
  CreateFaqRequest,
  FaqListFilters,
  UpdateFaqRequest,
} from '../models/faq.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class FaqService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  private get baseUrl(): string {
    return this.config.apiBaseUrl;
  }

  list(filters: FaqListFilters): Observable<PageOf<AdminFaqView>> {
    const params = buildHttpParams(filters);
    return this.http.get<PageOf<AdminFaqView>>(`${this.baseUrl}/api/admin/faq`, { params });
  }

  getById(id: string): Observable<AdminFaqView> {
    return this.http.get<AdminFaqView>(`${this.baseUrl}/api/admin/faq/${id}`);
  }

  create(request: CreateFaqRequest): Observable<AdminFaqView> {
    return this.http.post<AdminFaqView>(`${this.baseUrl}/api/admin/faq`, request);
  }

  update(id: string, request: UpdateFaqRequest): Observable<AdminFaqView> {
    return this.http.put<AdminFaqView>(`${this.baseUrl}/api/admin/faq/${id}`, request);
  }

  setActive(id: string, active: boolean): Observable<AdminFaqView> {
    return this.http.patch<AdminFaqView>(`${this.baseUrl}/api/admin/faq/${id}/active`, {
      active,
    });
  }
}
