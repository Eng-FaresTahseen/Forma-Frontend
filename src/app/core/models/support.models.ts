export type TicketCategory =
  | 'ACCOUNT'
  | 'SUBSCRIPTION'
  | 'WORKOUT'
  | 'NUTRITION'
  | 'AI_COACH'
  | 'BUG_REPORT'
  | 'OTHER';

export type TicketStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface SupportRequester {
  id: string;
  publicId: string;
  name: string;
  email: string;
  accountCreatedAt: string;
}

export interface AdminTicketView {
  id: string;
  subject: string;
  category: TicketCategory;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
  lastActivityAt: string;
  closedAt: string | null;
  lastUserMessageAt: string | null;
  lastAdminMessageAt: string | null;
  assignedAdminId: string | null;
  assignedAdminName: string | null;
  unreadByAdmin: boolean;
  awaitingAdminResponse: boolean;
  requester: SupportRequester;
}

export interface SupportSummary {
  generatedAt: string;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  activeTickets: number;
  unassignedActiveTickets: number;
  awaitingAdminResponse: number;
  unreadByAdmin: number;
  assignedToMe: number;
}

export interface SupportTicketsFilters {
  status?: TicketStatus;
  category?: TicketCategory;
  requesterId?: string;
  createdFrom?: string;
  createdTo?: string;
  unreadByAdmin?: boolean;
  awaitingAdmin?: boolean;
  assigned?: boolean;
  assigneeId?: string;
  page?: number;
  size?: number;
}

export interface AdminTicketDetailResponse {
  ticket: AdminTicketView;
  recentEvents: Array<{
    id: string;
    eventType: string;
    actorId: string;
    fromValue: string | null;
    toValue: string | null;
    createdAt: string;
  }>;
}

export type MessageAuthorSide = 'USER' | 'ADMIN';

export interface AdminMessageView {
  id: string;
  authorSide: MessageAuthorSide;
  authorUserId: string;
  body: string;
  createdAt: string;
}

export interface NoteView {
  id: string;
  authorAdminId: string;
  body: string;
  createdAt: string;
}
