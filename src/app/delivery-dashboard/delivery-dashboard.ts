import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartService, OrderRecord, OrderStatus } from '../services/cart.service';

@Component({
  selector: 'app-delivery-dashboard',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './delivery-dashboard.html',
  styleUrl: './delivery-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DeliveryDashboard {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  readonly deliveryPartnerId = this.authService.getCurrentUser()?.email ?? 'delivery@veljimart.com';
  readonly riderName = this.authService.getUsername() || 'Rider';

  orders = signal<OrderRecord[]>([]);
  activeFilter = signal<'all' | 'assigned' | 'transit' | 'delivered'>('all');
  readonly profileOpen = signal(false);
  profileMessage = '';
  profileName = this.authService.getCurrentUser()?.fullName ?? '';
  profilePhone = this.authService.getCurrentUser()?.phone ?? '';
  profileAddress = this.authService.getCurrentUser()?.homeAddress ?? '';
  profileCity = this.authService.getCurrentUser()?.city ?? '';
  profileVehicle = this.authService.getCurrentUser()?.vehicleType ?? '';
  profileVehicleRegistration = this.authService.getCurrentUser()?.vehicleRegistration ?? '';

  readonly totalCount = computed(() => this.orders().length);
  readonly assignedCount = computed(() => this.orders().filter((o) => o.status === 'Assigned').length);
  readonly pendingCount = computed(() =>
    this.orders().filter((o) => !['Delivered', 'Cancelled'].includes(o.status)).length
  );
  readonly inTransitCount = computed(() =>
    this.orders().filter((o) => o.status === 'PickedUp' || o.status === 'OutForDelivery').length
  );
  readonly deliveredCount = computed(() => this.orders().filter((o) => o.status === 'Delivered').length);
  readonly payoutRate = this.authService.getDeliveryPayoutRate();
  readonly deliveryEarnings = computed(() =>
    this.payoutRate === null ? null : this.deliveredCount() * this.payoutRate
  );

  readonly codCollectedTotal = computed(() =>
    this.orders()
      .filter((o) => o.paymentStatus === 'Collected')
      .reduce((sum, o) => sum + o.total, 0)
  );

  readonly codPendingTotal = computed(() =>
    this.orders()
      .filter((o) => o.paymentStatus === 'Pending' && o.status !== 'Cancelled' && o.status !== 'Failed')
      .reduce((sum, o) => sum + o.total, 0)
  );

  readonly filteredOrders = computed(() => {
    const list = this.orders();
    const filter = this.activeFilter();
    switch (filter) {
      case 'assigned':
        return list.filter((o) => o.status === 'Assigned');
      case 'transit':
        return list.filter((o) => o.status === 'PickedUp' || o.status === 'OutForDelivery');
      case 'delivered':
        return list.filter((o) => o.status === 'Delivered');
      default:
        return list;
    }
  });

  constructor() {
    this.refreshOrders();
  }

  refreshOrders(): void {
    const user = this.authService.getCurrentUser();
    const all = this.cartService.getOrderHistory();

    if (user?.role === 'admin') {
      this.orders.set(all.filter((o) => o.deliveryPartnerId || o.status === 'ReadyForPickup' || o.status === 'Assigned'));
    } else {
      this.orders.set(all.filter((order) => order.deliveryPartnerId === this.deliveryPartnerId));
    }
  }

  setFilter(filter: 'all' | 'assigned' | 'transit' | 'delivered'): void {
    this.activeFilter.set(filter);
  }

  toggleProfile(): void {
    this.profileMessage = '';
    this.profileOpen.update((open) => !open);
  }

  saveProfile(): void {
    const saved = this.authService.updateDeliveryProfile({
      fullName: this.profileName.trim(),
      phone: this.profilePhone.trim(),
      homeAddress: this.profileAddress.trim(),
      city: this.profileCity.trim(),
      vehicleType: this.profileVehicle.trim(),
      vehicleRegistration: this.profileVehicleRegistration.trim(),
    });
    this.profileMessage = saved
      ? 'Profile settings saved.'
      : 'Enter all profile details before saving.';
  }

  updateStatus(order: OrderRecord, status: OrderStatus): void {
    const note =
      status === 'Failed'
        ? 'Customer unavailable / payment pending at address'
        : status === 'PickedUp'
        ? 'Package picked up from Velji Mart central warehouse'
        : status === 'OutForDelivery'
        ? 'Rider dispatched to customer address'
        : status === 'Delivered'
        ? 'Handed over to customer'
        : undefined;

    if (this.cartService.updateOrderStatus(order.id, status, note)) {
      this.refreshOrders();
    }
  }

  collectCod(order: OrderRecord): void {
    if (this.cartService.collectCod(order.id)) {
      this.refreshOrders();
    }
  }

  formatPrice(value: number): string {
    return `Rs. ${value.toLocaleString('en-PK')}`;
  }

  logout(): void {
    if (confirm('Sign out from Delivery Partner Portal?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }
}