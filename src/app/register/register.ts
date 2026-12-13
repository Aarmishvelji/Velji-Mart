import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, UserRole } from '../services/auth.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Register implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly selectedRole = signal<UserRole>('user');

  fullName = '';
  username = '';
  email = '';
  phone = '';
  vehicleType = 'Motorcycle (70cc / 125cc)';
  zone = 'Karachi South (Clifton, DHA, Saddar)';
  cnic = '';
  homeAddress = '';
  city = '';
  profilePhoto = '';
  drivingLicence = '';
  vehicleRegistration = '';
  password = '';
  confirmPassword = '';
  showPassword = false;
  agreeTerms = false;

  errorMessage = '';
  successMessage = '';
  isLoading = false;
  photoError = '';

  readonly isDelivery = computed(() => this.selectedRole() === 'delivery-partner');

  readonly roleConfig = computed(() => {
    if (this.isDelivery()) {
      return {
        icon: '🛵',
        title: 'Delivery Partner Registration',
        subtitle: 'Sign up to become an authorized Velji Mart delivery rider in Karachi',
        badgeText: 'RIDER ENROLLMENT',
        badgeClass: 'delivery',
        submitLabel: 'Register as Delivery Partner',
        loginPrompt: 'Already an authorized rider?',
        loginLink: '/delivery-login',
        loginText: 'Rider Sign In',
      };
    }
    return {
      icon: '📝',
      title: 'Create Customer Account',
      subtitle: 'Join Velji Mart for fresh organic groceries & fast doorstep delivery',
      badgeText: 'CUSTOMER ACCOUNT',
      badgeClass: 'user',
      submitLabel: 'Create Customer Account',
      loginPrompt: 'Already have an account?',
      loginLink: '/login',
      loginText: 'Sign In here',
    };
  });

  ngOnInit(): void {
    const dataRole = this.route.snapshot.data['role'] as UserRole | undefined;
    if (dataRole === 'delivery-partner') {
      this.selectedRole.set('delivery-partner');
    } else {
      const qRole = this.route.snapshot.queryParamMap.get('role');
      if (qRole === 'delivery' || qRole === 'delivery-partner') {
        this.selectedRole.set('delivery-partner');
      }
    }
  }

  setRole(role: UserRole): void {
    this.selectedRole.set(role);
    this.errorMessage = '';
    this.successMessage = '';
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  async onPhotoSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.photoError = '';
    this.profilePhoto = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      this.photoError = 'Choose a JPEG, PNG, or WebP image file.';
      input.value = '';
      return;
    }
    if (file.size > 512 * 1024) {
      this.photoError = 'Profile photo must be 512 KB or smaller.';
      input.value = '';
      return;
    }

    try {
      this.profilePhoto = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => typeof reader.result === 'string'
          ? resolve(reader.result)
          : reject(new Error('The image could not be read.'));
        reader.onerror = () => reject(new Error('The image could not be read.'));
        reader.readAsDataURL(file);
      });
    } catch (error) {
      this.photoError = error instanceof Error ? error.message : 'The image could not be read.';
    }
  }

  async onRegister(): Promise<void> {
    this.errorMessage = '';
    this.successMessage = '';

    const uname = this.username.trim();
    const mail = this.email.trim();
    const pwd = this.password;

    if (!uname || !mail || !pwd) {
      this.errorMessage = 'Please fill out all required fields.';
      return;
    }

    if (!/^[a-zA-Z0-9._-]{3,30}$/.test(uname)) {
      this.errorMessage = 'Username must be 3-30 characters using letters, numbers, dots, underscores, or hyphens.';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    if (pwd.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters.';
      return;
    }

    if (pwd !== this.confirmPassword) {
      this.errorMessage = 'Passwords do not match.';
      return;
    }

    if (this.isDelivery() && !this.phone.trim()) {
      this.errorMessage = 'Delivery riders must provide a valid contact number.';
      return;
    }

    if (this.isDelivery()) {
      if (!/^\+?[0-9\s()-]{7,20}$/.test(this.phone.trim())) {
        this.errorMessage = 'Enter a valid mobile number.';
        return;
      }
      const cnicDigits = this.cnic.replace(/\D/g, '');
      if (!this.fullName.trim() || !this.homeAddress.trim() || !this.city.trim()) {
        this.errorMessage = 'Please provide your full name, home address, and city.';
        return;
      }
      if (cnicDigits.length !== 13) {
        this.errorMessage = 'Enter a valid 13-digit CNIC number.';
        return;
      }
      if (!this.profilePhoto || !this.drivingLicence.trim() || !this.vehicleRegistration.trim()) {
        this.errorMessage = 'Add a profile photo, driving licence information, and vehicle registration number.';
        return;
      }
    }

    if (!this.agreeTerms) {
      this.errorMessage = 'Please review and accept the Terms & Conditions to proceed.';
      return;
    }

    this.isLoading = true;
    try {
      const extra = {
        fullName: this.fullName.trim() || undefined,
        phone: this.phone.trim() || undefined,
        vehicleType: this.isDelivery() ? this.vehicleType : undefined,
        zone: this.isDelivery() ? this.zone : undefined,
        cnic: this.isDelivery() ? this.cnic.trim() : undefined,
        homeAddress: this.isDelivery() ? this.homeAddress.trim() : undefined,
        city: this.isDelivery() ? this.city.trim() : undefined,
        profilePhoto: this.isDelivery() ? this.profilePhoto : undefined,
        drivingLicence: this.isDelivery() ? this.drivingLicence.trim() : undefined,
        vehicleRegistration: this.isDelivery() ? this.vehicleRegistration.trim() : undefined,
      };

      const success = await this.auth.register(uname, mail, pwd, this.selectedRole(), extra);
      if (!success) {
        this.errorMessage = 'Username or email address is already in use.';
        return;
      }

      const isRider = this.isDelivery();
      this.successMessage = isRider
        ? 'Application submitted for admin approval. Sign in to check its status.'
        : 'Registration successful! Redirecting to sign in...';

      await this.router.navigate([isRider ? '/delivery-login' : '/login']);
    } catch {
      this.errorMessage = 'Registration could not be completed. Please try again.';
    } finally {
      this.isLoading = false;
    }
  }
}
