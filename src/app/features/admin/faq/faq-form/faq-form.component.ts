import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FaqService } from '../../../../core/services/faq.service';
import { ToastService } from '../../../../shared/components/toast/toast.service';
import { FaqCategory } from '../../../../core/models/faq.models';

type LoadState = 'loading' | 'ready' | 'error';

@Component({
  selector: 'forma-admin-faq-form',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './faq-form.component.html',
})
export class FaqFormComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly faq = inject(FaqService);
  private readonly toast = inject(ToastService);

  private readonly faqId = this.route.snapshot.paramMap.get('faqId');
  protected readonly isEdit = this.faqId !== null;

  protected readonly state = signal<LoadState>(this.isEdit ? 'loading' : 'ready');
  protected readonly submitting = signal(false);

  protected question = '';
  protected answer = '';
  protected category: FaqCategory = 'GENERAL';
  protected displayOrder = 0;
  protected active = true;

  constructor() {
    if (this.isEdit) this.loadExisting();
  }

  private loadExisting(): void {
    this.faq.getById(this.faqId!).subscribe({
      next: (res) => {
        this.question = res.question;
        this.answer = res.answer;
        this.category = res.category;
        this.displayOrder = res.displayOrder;
        this.active = res.active;
        this.state.set('ready');
      },
      error: () => this.state.set('error'),
    });
  }

  submit(): void {
    if (!this.question.trim() || !this.answer.trim()) {
      this.toast.error('Question and answer are required.');
      return;
    }
    this.submitting.set(true);

    const done = () => {
      this.toast.success(this.isEdit ? 'FAQ updated.' : 'FAQ created.');
      this.router.navigateByUrl('/admin/faq');
    };
    const fail = () => {
      this.toast.error('Could not save this FAQ.');
      this.submitting.set(false);
    };

    if (this.isEdit) {
      this.faq
        .update(this.faqId!, {
          question: this.question,
          answer: this.answer,
          category: this.category,
          displayOrder: this.displayOrder,
        })
        .subscribe({ next: done, error: fail });
    } else {
      this.faq
        .create({
          question: this.question,
          answer: this.answer,
          category: this.category,
          displayOrder: this.displayOrder,
          active: this.active,
        })
        .subscribe({ next: done, error: fail });
    }
  }
}
