import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-delivery-status',
  imports: [RouterLink],
  templateUrl: './delivery-status.html',
  styleUrl: './delivery-status.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliveryStatus {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly applicant = this.auth.getCurrentUser();
  readonly status = computed(() => this.auth.getCurrentUser()?.applicationStatus ?? 'Pending Approval');

  logout(): void {
    this.auth.logout();
    void this.router.navigate(['/delivery-login']);
  }
}
