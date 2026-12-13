import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { FeedbackComponent } from '../feedback/feedback';
import { NavbarComponent } from '../navbar/navbar';

export interface ContactInquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  inquiryType: string;
  subject: string;
  message: string;
  timestamp: string;
}

const pakistaniMobileValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const normalized = String(control.value ?? '').replace(/[\s()-]/g, '');
  return /^(?:(?:\+|00)?92|0)?3\d{9}$/.test(normalized) ? null : { pakistaniMobile: true };
};

@Component({
  selector: 'app-contact',
  imports: [CommonModule, ReactiveFormsModule, RouterLink, FeedbackComponent, NavbarComponent],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactComponent {
  private readonly fb = inject(FormBuilder);
  private readonly STORAGE_KEY = 'velji-contact-inquiries';

  readonly isSubmitted = signal(false);
  readonly submittedRefId = signal('');
  readonly errorMessage = signal('');
  readonly isSubmitting = signal(false);

  readonly activeFaq = signal<number | null>(null);

  readonly contactForm: FormGroup = this.fb.group({
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, pakistaniMobileValidator]],
    inquiryType: ['General Inquiry', [Validators.required]],
    subject: ['', [Validators.required, Validators.minLength(4)]],
    message: ['', [Validators.required, Validators.minLength(15)]],
  });

  readonly storeLocations = [
    {
      title: 'Velji Mart Central Dispatch & Organic Hub',
      address: 'Plot 42-B, Commercial Area, Phase 6, D.H.A, Karachi, Sindh, Pakistan',
      phone: '+92 300 1234567 / +92 21 35870000',
      email: 'support@veljimart.com',
      hours: 'Mon - Sat: 8:00 AM – 10:00 PM | Sun: 9:00 AM – 8:00 PM',
      isPrimary: true,
    },
    {
      title: 'Sindh Farm Procurement & Quality Cell',
      address: 'National Highway N-5, Near Organic Orchards, Hyderabad / Mirpur Khas Bypass, Sindh',
      phone: '+92 312 9876543',
      email: 'procurement@veljimart.com',
      hours: 'Mon - Fri: 7:00 AM – 5:00 PM',
      isPrimary: false,
    },
  ];

  readonly faqs = [
    {
      question: 'What are the delivery timelines across Karachi?',
      answer: 'Standard deliveries across Karachi arrive within 24 to 36 hours. Priority same-day delivery is available for orders confirmed before 12:00 PM.',
    },
    {
      question: 'Do you offer Cash on Delivery (COD)?',
      answer: 'Yes! We offer Cash on Delivery (COD) across all areas of Karachi, alongside online bank transfers and JazzCash / EasyPaisa.',
    },
    {
      question: 'How do you guarantee freshness and authenticity of flours and dairy?',
      answer: 'Our whole-grain flours (Atta, Suji, Bajra, Jowar) are stone-ground on small batches without artificial bleaching or preservatives. Dairy products like Desi Ghee are churned from grass-fed cattle milk.',
    },
    {
      question: 'Can I purchase in bulk or wholesale for commercial kitchen use?',
      answer: 'Yes, we provide bulk wholesale rates for 20kg to 500kg sacks of grains, flours, natural sweeteners, and seeds. Select "Bulk & Wholesale Order" in the contact form or call our B2B desk.',
    },
  ];

  toggleFaq(index: number): void {
    if (this.activeFaq() === index) {
      this.activeFaq.set(null);
    } else {
      this.activeFaq.set(index);
    }
  }

  onSubmit(): void {
    this.errorMessage.set('');

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      this.errorMessage.set('Please fill out all required fields with valid details.');
      return;
    }

    this.isSubmitting.set(true);
    const formValue = this.contactForm.value;

    const refId = 'VM-INQ-' + Date.now().toString().slice(-6);
    const inquiry: ContactInquiry = {
      id: refId,
      fullName: formValue.fullName.trim(),
      email: formValue.email.trim(),
      phone: formValue.phone.trim(),
      inquiryType: formValue.inquiryType,
      subject: formValue.subject.trim(),
      message: formValue.message.trim(),
      timestamp: new Date().toISOString(),
    };

    if (typeof localStorage !== 'undefined') {
      try {
        const raw = localStorage.getItem(this.STORAGE_KEY);
        const list: ContactInquiry[] = raw ? JSON.parse(raw) : [];

        // Duplicate check within recent entries
        const isDuplicate = list.some(
          (i) => i.email === inquiry.email && i.message === inquiry.message
        );

        if (isDuplicate) {
          this.errorMessage.set('You have already submitted this inquiry recently. Our team will contact you shortly.');
          this.isSubmitting.set(false);
          return;
        }

        list.unshift(inquiry);
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
      } catch {
        // fallback
      }
    }

    this.isSubmitting.set(false);
    this.submittedRefId.set(refId);
    this.isSubmitted.set(true);
  }

  resetForm(): void {
    this.contactForm.reset({
      inquiryType: 'General Inquiry',
    });
    this.isSubmitted.set(false);
    this.submittedRefId.set('');
    this.errorMessage.set('');
  }
}
