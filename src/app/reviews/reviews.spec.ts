import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReviewService } from '../services/review.service';
import { ReviewsComponent } from './reviews';

describe('ReviewsComponent', () => {
  let component: ReviewsComponent;
  let fixture: ComponentFixture<ReviewsComponent>;
  let reviewService: ReviewService;

  beforeEach(async () => {
    localStorage.removeItem('velji-customer-reviews');
    await TestBed.configureTestingModule({ imports: [ReviewsComponent] }).compileComponents();
    fixture = TestBed.createComponent(ReviewsComponent);
    component = fixture.componentInstance;
    reviewService = TestBed.inject(ReviewService);
    fixture.componentRef.setInput('productId', 1);
    fixture.componentRef.setInput('productName', 'Almonds');
    await fixture.whenStable();
  });

  afterEach(() => {
    localStorage.removeItem('velji-customer-reviews');
  });

  it('should not describe a submitted unverified review as verified', () => {
    component.authorName.set('Ayesha');
    component.reviewTitle.set('Great product');
    component.reviewComment.set('Fresh and delicious almonds.');

    component.submitReview();
    fixture.detectChanges();

    expect(reviewService.allReviews()[0].verifiedBuyer).toBe(false);
    expect(component.submitMessage()).toContain('review has been submitted successfully');
    expect(component.submitMessage()).not.toContain('verified');
  });

  it('does not show a fabricated rating when a product has no reviews', () => {
    fixture.componentRef.setInput('productId', 185);
    fixture.detectChanges();

    expect(component.averageRating()).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('No customer ratings yet.');
    expect(fixture.nativeElement.textContent).not.toContain('Based on 0 customer review(s)');
  });
});
