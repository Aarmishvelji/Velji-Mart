import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReviewService } from '../services/review.service';

@Component({
  selector: 'app-reviews',
  imports: [CommonModule, FormsModule],
  templateUrl: './reviews.html',
  styleUrl: './reviews.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReviewsComponent {
  private readonly reviewService = inject(ReviewService);

  readonly productId = input<number | undefined>(undefined);
  readonly productName = input<string | undefined>(undefined);

  readonly showForm = signal<boolean>(false);
  readonly visibleCount = signal<number>(4);

  // Form fields
  readonly authorName = signal<string>('');
  readonly authorCity = signal<string>('');
  readonly rating = signal<number>(5);
  readonly reviewTitle = signal<string>('');
  readonly reviewComment = signal<string>('');
  readonly submitMessage = signal<string>('');
  readonly submitError = signal<string>('');

  readonly reviews = computed(() => {
    const pid = this.productId();
    return this.reviewService.getReviewsForProduct(pid);
  });

  readonly paginatedReviews = computed(() => {
    return this.reviews().slice(0, this.visibleCount());
  });

  readonly hasMore = computed(() => {
    return this.visibleCount() < this.reviews().length;
  });

  readonly averageRating = computed(() => {
    const list = this.reviews();
    if (list.length === 0) return 0;
    const sum = list.reduce((acc, r) => acc + r.rating, 0);
    return Math.round((sum / list.length) * 10) / 10;
  });

  toggleForm(): void {
    this.showForm.update((v) => !v);
    this.submitMessage.set('');
    this.submitError.set('');
  }

  setRating(stars: number): void {
    this.rating.set(stars);
  }

  loadMore(): void {
    this.visibleCount.update((c) => c + 4);
  }

  submitReview(): void {
    this.submitError.set('');
    this.submitMessage.set('');

    const name = this.authorName().trim();
    const title = this.reviewTitle().trim();
    const comment = this.reviewComment().trim();

    if (!name) {
      this.submitError.set('Please provide your name.');
      return;
    }
    if (!title || title.length < 3) {
      this.submitError.set('Please provide a short headline for your review.');
      return;
    }
    if (!comment || comment.length < 10) {
      this.submitError.set('Please write a helpful review description (at least 10 characters).');
      return;
    }

    this.reviewService.addReview({
      productId: this.productId(),
      productName: this.productName(),
      authorName: name,
      city: this.authorCity().trim() || 'Karachi, Pakistan',
      rating: this.rating(),
      title,
      comment,
    });

    this.submitMessage.set('Thank you! Your review has been submitted successfully.');
    this.authorName.set('');
    this.authorCity.set('');
    this.reviewTitle.set('');
    this.reviewComment.set('');
    this.rating.set(5);
    this.showForm.set(false);
  }
}
