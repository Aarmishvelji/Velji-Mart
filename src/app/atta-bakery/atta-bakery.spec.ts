import { TestBed } from '@angular/core/testing';
import { AttaBakeryComponent } from './atta-bakery';
import { AttaBakeryService } from '../services/atta-bakery.service';

describe('AttaBakeryComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttaBakeryComponent],
    }).compileComponents();
  });

  it('should render all 22 recipes with zero images', () => {
    const fixture = TestBed.createComponent(AttaBakeryComponent);
    const service = TestBed.inject(AttaBakeryService);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('img').length).toBe(0);
    expect(compiled.querySelectorAll('picture').length).toBe(0);
    expect(compiled.querySelectorAll('.ab-card').length).toBe(service.recipes.length);
    expect(service.recipes.length).toBe(22);
  });

  it('should filter recipes by section and search while keeping zero images', () => {
    const fixture = TestBed.createComponent(AttaBakeryComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.activeSection = 'Cakes';
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.ab-card').length).toBeGreaterThan(0);
    expect(compiled.querySelectorAll('img').length).toBe(0);

    component.searchValue = 'Banana';
    fixture.detectChanges();
    expect(compiled.textContent).toContain('Banana Atta Cake');
    expect(compiled.querySelectorAll('img').length).toBe(0);
  });
});
