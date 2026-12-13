import { TestBed } from '@angular/core/testing';
import { SunnahRecipesComponent } from './sunnah-recipes';

describe('SunnahRecipesComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SunnahRecipesComponent],
    }).compileComponents();
  });

  it('renders all sunnah recipes with references and without any images', () => {
    const fixture = TestBed.createComponent(SunnahRecipesComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('img')).toHaveLength(0);
    expect(el.querySelectorAll('.sr-card')).toHaveLength(11);
    expect(el.textContent).toContain('Talbina Porridge');
    expect(el.textContent).toContain('Sahih Bukhari');
  }, 15000);
});
