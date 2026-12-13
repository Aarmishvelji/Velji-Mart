import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface CustomerFeedback {
  id: string;
  name?: string;
  contact?: string;
  category: string;
  rating: number;
  message: string;
  timestamp: string;
}

@Component({
  selector: 'app-feedback',
  imports: [CommonModule, FormsModule],
  templateUrl: './feedback.html',
  styleUrl: './feedback.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeedbackComponent {
  private readonly FEEDBACK_STORAGE = 'velji-customer-feedback';

  readonly categories = [
    'Product Quality & Purity',
    'Packaging & Freshness',
    'Karachi Delivery & COD Service',
    'Pricing & Pack Sizes',
    'Website & Mobile Experience',
    'Product Request / General Suggestion',
  ];

  readonly name = signal<string>('');
  readonly contact = signal<string>('');
  readonly category = signal<string>('Product Quality & Purity');
  readonly rating = signal<number>(5);
  readonly message = signal<string>('');

  readonly isSubmitted = signal<boolean>(false);
  readonly errorMessage = signal<string>('');
  readonly isSubmitting = signal<boolean>(false);

  setRating(stars: number): void {
    this.rating.set(stars);
  }

  submitFeedback(): void {
    this.errorMessage.set('');
    const msg = this.message().trim();

    if (!msg || msg.length < 8) {
      this.errorMessage.set('Please provide a message of at least 8 characters explaining your feedback.');
      return;
    }

    this.isSubmitting.set(true);

    const feedbackEntry: CustomerFeedback = {
      id: 'FB-' + Date.now(),
      name: this.name().trim() || 'Anonymous Patron',
      contact: this.contact().trim() || undefined,
      category: this.category(),
      rating: this.rating(),
      message: msg,
      timestamp: new Date().toISOString(),
    };

    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(this.FEEDBACK_STORAGE);
        const list: CustomerFeedback[] = raw ? JSON.parse(raw) : [];

        // Duplicate check (same contact & same message within same session)
        const isDuplicate = list.some(
          (f) => f.message === msg && f.contact === feedbackEntry.contact
        );
        if (isDuplicate) {
          this.errorMessage.set('This feedback entry was already received recently. Thank you!');
          this.isSubmitting.set(false);
          return;
        }

        list.unshift(feedbackEntry);
        localStorage.setItem(this.FEEDBACK_STORAGE, JSON.stringify(list));
      } catch {
        // storage fallback
      }
    }

    this.isSubmitting.set(false);
    this.isSubmitted.set(true);
  }

  resetForm(): void {
    this.name.set('');
    this.contact.set('');
    this.category.set('Product Quality & Purity');
    this.rating.set(5);
    this.message.set('');
    this.errorMessage.set('');
    this.isSubmitted.set(false);
  }
}
