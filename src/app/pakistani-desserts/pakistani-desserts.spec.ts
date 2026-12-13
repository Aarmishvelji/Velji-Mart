import { TestBed } from '@angular/core/testing';
import { PakistaniDessertsComponent } from './pakistani-desserts';

describe('PakistaniDessertsComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PakistaniDessertsComponent],
    }).compileComponents();
  });

  it('renders all dessert recipes with text details and without any images', () => {
    const fixture = TestBed.createComponent(PakistaniDessertsComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('img')).toHaveLength(0);
    expect(el.querySelectorAll('.pd-card')).toHaveLength(15);
    expect(el.textContent).toContain('Healthy Kheer');
    expect(el.textContent).toContain('Healthy Lab-e-Shireen');
  }, 15000);
});
