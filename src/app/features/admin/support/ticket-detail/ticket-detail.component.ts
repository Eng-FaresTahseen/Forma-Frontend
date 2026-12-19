import { Component, inject, signal } from '@angular/core';
import { SlicePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { SupportService } from '../../../../core/services/support.service';
import { UsersService } from '../../../../core/services/users.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import {
  AdminMessageView,
  AdminTicketDetailResponse,
  NoteView,
  TicketStatus,
} from '../../../../core/models/support.models';
import { AdminUserListItem } from '../../../../core/models/user.models';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-ticket-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, SlicePipe],
  templateUrl: './ticket-detail.component.html',
})
export class TicketDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly support = inject(SupportService);
  private readonly users = inject(UsersService);
  private readonly toast = inject(ToastService);

  private readonly ticketId = this.route.snapshot.paramMap.get('ticketId')!;

  protected readonly state = signal<LoadState>('loading');
  protected readonly detail = signal<AdminTicketDetailResponse | null>(null);

  protected readonly messagesState = signal<LoadState>('loading');
  protected readonly messages = signal<AdminMessageView[]>([]);

  protected readonly notesState = signal<LoadState>('loading');
  protected readonly notes = signal<NoteView[]>([]);

  protected readonly admins = signal<AdminUserListItem[]>([]);

  protected replyBody = '';
  protected noteBody = '';
  protected readonly sendingReply = signal(false);
  protected readonly sendingNote = signal(false);

  constructor() {
    this.load();
    this.loadMessages();
    this.loadNotes();
    this.users.listAdmins().subscribe({ next: (res) => this.admins.set(res.items) });
    // Viewing the ticket implies the admin has seen it.
    this.support.markRead(this.ticketId).subscribe();
  }

  load(): void {
    this.state.set('loading');
    this.support.getTicket(this.ticketId).subscribe({
      next: (res) => {
        this.detail.set(res);
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  loadMessages(): void {
    this.messagesState.set('loading');
    this.support.getMessages(this.ticketId).subscribe({
      next: (res) => {
        this.messages.set(res.items);
        this.messagesState.set('ready');
      },
      error: () => this.messagesState.set('error'),
    });
  }

  loadNotes(): void {
    this.notesState.set('loading');
    this.support.getNotes(this.ticketId).subscribe({
      next: (res) => {
        this.notes.set(res.items);
        this.notesState.set('ready');
      },
      error: () => this.notesState.set('error'),
    });
  }

  setStatus(status: TicketStatus): void {
    this.support.setStatus(this.ticketId, status).subscribe({
      next: () => {
        this.toast.success('Status updated.');
        this.load();
      },
      error: () => this.toast.error('Could not update status.'),
    });
  }

  setAssignee(assigneeId: string): void {
    this.support.setAssignee(this.ticketId, assigneeId || null).subscribe({
      next: () => {
        this.toast.success('Assignee updated.');
        this.load();
      },
      error: () => this.toast.error('Could not update assignee.'),
    });
  }

  sendReply(): void {
    const body = this.replyBody.trim();
    if (!body) return;
    this.sendingReply.set(true);
    this.support.postMessage(this.ticketId, body).subscribe({
      next: () => {
        this.replyBody = '';
        this.sendingReply.set(false);
        this.loadMessages();
        this.load();
      },
      error: () => {
        this.toast.error('Could not send the reply.');
        this.sendingReply.set(false);
      },
    });
  }

  sendNote(): void {
    const body = this.noteBody.trim();
    if (!body) return;
    this.sendingNote.set(true);
    this.support.postNote(this.ticketId, body).subscribe({
      next: () => {
        this.noteBody = '';
        this.sendingNote.set(false);
        this.loadNotes();
      },
      error: () => {
        this.toast.error('Could not save the note.');
        this.sendingNote.set(false);
      },
    });
  }
}
