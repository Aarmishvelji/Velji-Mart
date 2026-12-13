import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { CartService, OrderStatus } from '../services/cart.service';
import { InvoicePdfService } from '../services/invoice-pdf.service';
import { ProductService } from '../services/product.service';

export interface UserOrder {
  id: number;
  product: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: 'Pending' | 'Collected';
  date: string;
}

@Component({
  selector: 'app-user-dashboard',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './user-dashboard.html',
  styleUrl: './user-dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UserDashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);
  private readonly productService = inject(ProductService);
  private readonly invoicePdfService = inject(InvoicePdfService);

  userName = '';
  todayDate = '';
  activeMenu = 'overview';

  readonly rewardsPoints = 250;
  readonly rewardsTier = 'Gold Naturalist Member';
  readonly rewardsValue = 250;

  menuItems = [
    { key: 'overview', label: 'Overview', icon: 'bi-house-door-fill', link: '/user' },
    { key: 'orders', label: 'My Orders', icon: 'bi-bag-check-fill', link: '/user' },
    { key: 'shop', label: 'Shop Natural Foods', icon: 'bi-shop', link: '/shop' },
    { key: 'profile', label: 'Profile', icon: 'bi-person-circle', link: '/user' },
    { key: 'settings', label: 'Theme & Settings', icon: 'bi-gear-fill', link: '/settings' },
    { key: 'delivery', label: 'Delivery Portal', icon: 'bi-bicycle', link: '/delivery' },
  ];

  stats = { myOrders: 0, pending: 0, delivered: 0, totalSpent: 0 };

  myOrders: UserOrder[] = [];
  filteredOrders: UserOrder[] = [];
  orderSearchTerm = '';
  orderStatusFilter = 'All';
  orderStatuses: string[] = ['All', 'Pending', 'Confirmed', 'Preparing', 'ReadyForPickup', 'Assigned', 'PickedUp', 'OutForDelivery', 'Delivered', 'Failed', 'Cancelled'];

  profileName = '';
  profileEmail = '';
  profilePhone = '+92 300 9876543';
  profileAddress = 'Karachi, Sindh, Pakistan';

  ngOnInit(): void {
    this.userName = this.auth.getUsername() || 'Customer';
    this.profileName = this.userName;
    const currentUser = this.auth.getCurrentUser();
    this.profileEmail = currentUser?.email ?? 'brahamdagh@user.com';

    const today = new Date();
    this.todayDate = today.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    this.refreshOrders();
  }

  refreshOrders(): void {
    const currentUser = this.auth.getCurrentUser();
    const all = this.cartService.getOrderHistory();

    const userOrders = all.filter(
      (order) =>
        order.customerId === currentUser?.email ||
        (currentUser?.username === 'BRAHAMDAGH' && order.customerId === 'brahamdagh@user.com')
    );

    this.myOrders = userOrders.map((order) => ({
      id: order.id,
      product: order.items.map((item) => `${item.name} x${item.quantity}`).join(', '),
      amount: order.total,
      status: order.status,
      paymentStatus: order.paymentStatus,
      date: new Date(order.createdAt).toLocaleDateString('en-PK'),
    }));

    this.filteredOrders = [...this.myOrders];
    this.stats = {
      myOrders: this.myOrders.length,
      pending: this.myOrders.filter((order) => !['Delivered', 'Cancelled'].includes(order.status)).length,
      delivered: this.myOrders.filter((order) => order.status === 'Delivered').length,
      totalSpent: this.myOrders.reduce((total, order) => total + order.amount, 0),
    };
  }

  setActiveMenu(key: string): void {
    this.activeMenu = key;
  }

  formatCurrency(num: number): string {
    return 'Rs. ' + Math.round(Number(num)).toLocaleString('en-PK');
  }

  statusBadge(status: string): string {
    switch (status) {
      case 'Delivered':
        return 'bg-success';
      case 'OutForDelivery':
      case 'PickedUp':
        return 'bg-info text-dark';
      case 'Pending':
      case 'Confirmed':
      case 'Preparing':
      case 'ReadyForPickup':
      case 'Assigned':
        return 'bg-warning text-dark';
      case 'Failed':
      case 'Cancelled':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  applyOrderFilter(): void {
    this.filteredOrders = this.myOrders.filter((o) => {
      const matchesSearch = o.product.toLowerCase().includes(this.orderSearchTerm.toLowerCase().trim());
      const matchesStatus = this.orderStatusFilter === 'All' || o.status === this.orderStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  reorder(orderId: number): void {
    const all = this.cartService.getOrderHistory();
    const order = all.find((o) => o.id === orderId);
    if (!order) {
      alert('Order record not found.');
      return;
    }

    let addedCount = 0;
    const skippedItems: string[] = [];

    for (const item of order.items) {
      const liveProduct = this.productService.getProductById(item.productId);
      if (liveProduct && liveProduct.stock > 0) {
        this.cartService.addToCart(liveProduct, item.quantity);
        addedCount += item.quantity;
      } else {
        skippedItems.push(item.name);
      }
    }

    if (addedCount > 0) {
      let msg = `✓ Reordered ${addedCount} item(s) to your cart!`;
      if (skippedItems.length > 0) {
        msg += ` Note: ${skippedItems.join(', ')} currently out of stock.`;
      }
      alert(msg);
      this.router.navigate(['/checkout']);
    } else {
      alert('None of the items from this past order are currently in stock.');
    }
  }

  downloadInvoice(orderId: number): void {
    const currentUser = this.auth.getCurrentUser();
    const order = this.cartService.getOrderById(orderId);
    if (!order) {
      alert('Order record not found.');
      return;
    }

    // Customer security ownership check: only permit viewing own orders
    if (
      order.customerId &&
      currentUser?.email &&
      order.customerId.toLowerCase() !== currentUser.email.toLowerCase() &&
      !(currentUser.username === 'BRAHAMDAGH' && order.customerId === 'brahamdagh@user.com')
    ) {
      alert('Unauthorized: You can only access invoices for your own account.');
      return;
    }

    const downloaded = this.invoicePdfService.downloadOrderPdf(order);
    if (!downloaded) {
      this.router.navigate(['/invoice'], { queryParams: { orderId } });
    }
  }

  saveProfile(): void {
    alert('Profile updated successfully! ✅');
  }

  logout(): void {
    if (confirm('Are you sure you want to log out?')) {
      this.auth.logout();
      this.router.navigate(['/login']);
    }
  }
}