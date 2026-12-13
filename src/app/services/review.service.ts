import { Injectable, signal } from '@angular/core';

export interface CustomerReview {
  id: string;
  productId?: number;
  productName?: string;
  authorName: string;
  city?: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  verifiedBuyer: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ReviewService {
  private readonly REVIEWS_KEY = 'velji-customer-reviews';

  private readonly initialReviews: CustomerReview[] = [
    {
      id: 'rev-1',
      productId: 132,
      productName: 'Whole Wheat Atta (Chakki Gandum)',
      authorName: 'Ayesha Siddiqui',
      city: 'Gulshan-e-Iqbal, Karachi',
      rating: 5,
      title: 'Real Chakki Atta with natural aroma',
      comment: 'Very soft rotis and you can actually see the wheat bran particles. Truly unbleached and fresh stone-ground.',
      date: '2026-10-15T10:30:00Z',
      verifiedBuyer: true,
    },
    {
      id: 'rev-2',
      productId: 144,
      productName: 'Traditional Jaggery Blocks (Desi Gur)',
      authorName: 'Tariq Mehmood',
      city: 'DHA Phase 6, Karachi',
      rating: 5,
      title: 'Clean Desi Gur with pure caramel note',
      comment: 'Finally found chemical-free jaggery in Karachi that melts smoothly in winter chai and panjiri.',
      date: '2026-10-16T14:15:00Z',
      verifiedBuyer: true,
    },
    {
      id: 'rev-3',
      productId: 133,
      productName: 'Pure Wheat Suji (Semolina)',
      authorName: 'Farhana Naz',
      city: 'PECHS, Karachi',
      rating: 5,
      title: 'Pristine golden grains for Halwa',
      comment: 'Made traditional suji halwa on Sunday. The golden granules roasted evenly and did not clump.',
      date: '2026-10-17T09:40:00Z',
      verifiedBuyer: true,
    },
    {
      id: 'rev-4',
      productId: 145,
      productName: 'Whole Fresh Coconut (Pani Wala Nariyal)',
      authorName: 'Rashid Khan',
      city: 'Clifton, Karachi',
      rating: 4,
      title: 'Sweet water and thick white meat',
      comment: 'Arrived fresh and undamaged via cash on delivery. Flesh was firm and very sweet.',
      date: '2026-10-18T16:20:00Z',
      verifiedBuyer: true,
    },
  ];

  private readonly reviews = signal<CustomerReview[]>(this.readStoredReviews());

  readonly allReviews = this.reviews.asReadonly();

  private readStoredReviews(): CustomerReview[] {
    if (typeof localStorage === 'undefined') return [...this.initialReviews];
    const raw = localStorage.getItem(this.REVIEWS_KEY);
    if (!raw) {
      localStorage.setItem(this.REVIEWS_KEY, JSON.stringify(this.initialReviews));
      return [...this.initialReviews];
    }
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...this.initialReviews];
    } catch {
      return [...this.initialReviews];
    }
  }

  getReviewsForProduct(productId?: number): CustomerReview[] {
    const list = this.reviews();
    if (!productId) return list;
    return list.filter((r) => r.productId === productId);
  }

  addReview(review: Omit<CustomerReview, 'id' | 'date' | 'verifiedBuyer'>): void {
    const newEntry: CustomerReview = {
      ...review,
      id: 'rev-' + Date.now(),
      date: new Date().toISOString(),
      verifiedBuyer: false,
    };

    const updated = [newEntry, ...this.reviews()];
    this.reviews.set(updated);
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(this.REVIEWS_KEY, JSON.stringify(updated));
    }
  }
}
