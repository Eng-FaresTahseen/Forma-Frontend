import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { RuntimeConfigService } from './runtime-config.service';
import { PageOf } from '../models/common.models';
import {
  AdminMessageView,
  AdminTicketDetailResponse,
  AdminTicketView,
  NoteView,
  SupportSummary,
  SupportTicketsFilters,
  TicketStatus,
} from '../models/support.models';
import { buildHttpParams } from '../../shared/utilities/http-params.util';

@Injectable({ providedIn: 'root' })
export class SupportService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);

  private get baseUrl(): string {
    return this.config.apiBaseUrl;
  }

  getSummary(): Observable<SupportSummary> {
    return this.http.get<SupportSummary>(`${this.baseUrl}/api/admin/support/summary`);
  }

  listTickets(filters: SupportTicketsFilters): Observable<PageOf<AdminTicketView>> {
    const params = buildHttpParams(filters);
    return this.http.get<PageOf<AdminTicketView>>(`${this.baseUrl}/api/admin/support/tickets`, {
      params,
    });
  }

  getTicket(ticketId: string): Observable<AdminTicketDetailResponse> {
    return this.http.get<AdminTicketDetailResponse>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}`
    );
  }

  getMessages(
    ticketId: string,
    page = 0,
    size = 50
  ): Observable<PageOf<AdminMessageView>> {
    const params = buildHttpParams({ page, size });
    return this.http.get<PageOf<AdminMessageView>>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}/messages`,
      { params }
    );
  }

  postMessage(ticketId: string, body: string): Observable<AdminMessageView> {
    return this.http.post<AdminMessageView>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}/messages`,
      { body }
    );
  }

  setStatus(ticketId: string, status: TicketStatus): Observable<AdminTicketView> {
    return this.http.patch<AdminTicketView>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}/status`,
      { status }
    );
  }

  setAssignee(ticketId: string, assigneeId: string | null): Observable<AdminTicketView> {
    return this.http.put<AdminTicketView>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}/assignee`,
      { assigneeId }
    );
  }

  getNotes(ticketId: string, page = 0, size = 50): Observable<PageOf<NoteView>> {
    const params = buildHttpParams({ page, size });
    return this.http.get<PageOf<NoteView>>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}/notes`,
      { params }
    );
  }

  postNote(ticketId: string, body: string): Observable<NoteView> {
    return this.http.post<NoteView>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}/notes`,
      { body }
    );
  }

  markRead(ticketId: string): Observable<AdminTicketView> {
    return this.http.post<AdminTicketView>(
      `${this.baseUrl}/api/admin/support/tickets/${ticketId}/read`,
      {}
    );
  }
}
