import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContactComponent } from './contact';

describe('ContactComponent', () => {
  let component: ContactComponent;
  let fixture: ComponentFixture<ContactComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContactComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ContactComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create the contact component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize contact form with invalid state when empty', () => {
    expect(component.contactForm.valid).toBe(false);
  });

  it('should validate form fields correctly', () => {
    component.contactForm.patchValue({
      fullName: 'Muhammad Ali',
      email: 'ali@example.com',
      phone: '03001234567',
      inquiryType: 'General Inquiry',
      subject: 'Inquiry about wheat flour',
      message: 'Hello, I would like to inquire about 10kg whole wheat flour availability.',
    });
    expect(component.contactForm.valid).toBe(true);
  });

  it('should reject alphabetic junk as a phone number', () => {
    const phone = component.contactForm.get('phone');
    phone?.setValue('phone-number');

    expect(phone?.hasError('pakistaniMobile')).toBe(true);
    expect(phone?.valid).toBe(false);
  });

  it.each(['03001234567', '+92 300 1234567', '0092-300-1234567', '3001234567'])(
    'should accept a plausible Pakistani mobile format: %s',
    (number) => {
      const phone = component.contactForm.get('phone');
      phone?.setValue(number);

      expect(phone?.valid).toBe(true);
    }
  );
});
