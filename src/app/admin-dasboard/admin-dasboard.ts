import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, DeliveryApplication, DeliveryApplicationStatus } from '../services/auth.service';
import { CartService, OrderStatus } from '../services/cart.service';
import { SupplierManagementComponent } from '../supplier-management/supplier-management';

interface Order {
  id: number;
  customer: string;
  product: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: 'Pending' | 'Collected';
  deliveryPartnerId?: string;
  date: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  role: 'Admin' | 'Manager' | 'User';
  status: 'Active' | 'Inactive';
  joinedDate: string;
}

@Component({
  selector: 'app-admin-dashboard',
  imports: [CommonModule, FormsModule, RouterLink, SupplierManagementComponent],
  templateUrl: './admin-dasboard.html',
  styleUrl: './admin-dasboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly cartService = inject(CartService);

  adminName = '';
  todayDate = '';
  activeMenu = 'dashboard';

  menuItems = [
    { key: 'dashboard', label: 'Dashboard', icon: 'bi-speedometer2', link: '/admin' },
    { key: 'suppliers', label: 'Supplier Hub', icon: 'bi-truck', link: '/admin' },
    { key: 'users', label: 'Users', icon: 'bi-people-fill', link: '/admin' },
    { key: 'delivery-applications', label: 'Delivery Applications', icon: 'bi-person-check-fill', link: '/admin' },
    { key: 'orders', label: 'Orders', icon: 'bi-cart-fill', link: '/admin' },
    { key: 'delivery', label: 'Delivery Operations', icon: 'bi-bicycle', link: '/delivery' },
    { key: 'inventory', label: 'Inventory', icon: 'bi-box-seam-fill', link: '/inventory' },
    { key: 'price-management', label: 'Global Price Update', icon: 'bi-tags-fill', link: '/admin/price-management' },
    { key: 'government-pricing', label: 'Government Pricing', icon: 'bi-globe2', link: '/admin/global-pricing' },
    { key: 'stock', label: 'Stock & Audits', icon: 'bi-clipboard-data-fill', link: '/stock' },
    { key: 'purchase', label: 'Purchase', icon: 'bi-bag-plus-fill', link: '/purchase' },
    { key: 'invoice', label: 'Invoice', icon: 'bi-receipt', link: '/invoice' },
    { key: 'sale', label: 'Sale Stock', icon: 'bi-cash-coin', link: '/stock' },
    { key: 'settings', label: 'Theme & Settings', icon: 'bi-gear-fill', link: '/settings' },
  ];

  stats = {
    totalUsers: 1248,
    totalOrders: 856,
    totalProducts: 342,
    totalRevenue: 128450,
    usersGrowth: 12.5,
    ordersGrowth: 8.3,
    productsGrowth: -2.1,
    revenueGrowth: 15.7,
  };

  recentOrders: Order[] = [];
  filteredOrders: Order[] = [];
  orderSearchTerm = '';
  orderStatusFilter = 'All';
  orderStatuses: string[] = ['All', 'Pending', 'Confirmed', 'Preparing', 'ReadyForPickup', 'Assigned', 'PickedUp', 'OutForDelivery', 'Delivered', 'Failed', 'Cancelled'];

  users: User[] = [
    { id: 1, name: 'Aarmish', email: 'aarmish@admin.com', role: 'Admin', status: 'Active', joinedDate: '2024-06-15' },
    { id: 2, name: 'Brahamdagh', email: 'brahamdagh@user.com', role: 'User', status: 'Active', joinedDate: '2024-08-20' },
    { id: 3, name: 'Ali Khan', email: 'ali@example.com', role: 'Manager', status: 'Active', joinedDate: '2024-09-10' },
    { id: 4, name: 'Sara Ahmed', email: 'sara@example.com', role: 'User', status: 'Inactive', joinedDate: '2024-10-05' },
  ];

  filteredUsers: User[] = [];
  deliveryApplications: DeliveryApplication[] = [];
  approvedDeliveryPartners: Pick<DeliveryApplication, 'username' | 'email' | 'fullName'>[] = [];
  payoutRateInput: number | null = this.auth.getDeliveryPayoutRate();
  payoutRateMessage = '';
  get pendingDeliveryApplicationCount(): number {
    return this.deliveryApplications.filter((applicant) => applicant.applicationStatus === 'Pending Approval').length;
  }
  userSearchTerm = '';
  userRoleFilter = 'All';
  userRoles: string[] = ['All', 'Admin', 'Manager', 'User'];

  ngOnInit(): void {
    this.adminName = this.auth.getUsername();
    const today = new Date();
    this.todayDate = today.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    this.refreshOrders();
    this.refreshDeliveryApplications();
    this.filteredUsers = [...this.users];
  }

  private refreshDeliveryApplications(): void {
    this.deliveryApplications = this.auth.getDeliveryApplications();
    this.approvedDeliveryPartners = this.auth.getApprovedDeliveryPartners();
  }

  setDeliveryApplicationStatus(
    applicant: DeliveryApplication,
    status: DeliveryApplicationStatus
  ): void {
    if (this.auth.updateDeliveryApplication(applicant.username, status)) {
      this.refreshDeliveryApplications();
    }
  }

  saveDeliveryPayoutRate(): void {
    this.payoutRateMessage = '';
    if (this.payoutRateInput === null || !this.auth.setDeliveryPayoutRate(this.payoutRateInput)) {
      this.payoutRateMessage = 'Enter a valid non-negative PKR amount.';
      return;
    }
    this.payoutRateMessage = 'Delivery payout rate saved.';
  }

  private refreshOrders(): void {
    this.recentOrders = this.cartService.getOrderHistory().map((order) => ({
      id: order.id,
      customer: order.customerName,
      product: order.items.map((item) => `${item.name} x${item.quantity}`).join(', '),
      amount: order.total,
      status: order.status,
      paymentStatus: order.paymentStatus,
      deliveryPartnerId: order.deliveryPartnerId,
      date: new Date(order.createdAt).toLocaleDateString('en-PK'),
    }));
    this.filteredOrders = [...this.recentOrders];
    this.stats = {
      ...this.stats,
      totalOrders: this.recentOrders.length,
      totalRevenue: this.recentOrders
        .filter((order) => order.paymentStatus === 'Collected')
        .reduce((total, order) => total + order.amount, 0),
    };
  }

  advanceOrder(order: Order): void {
    const nextStatus: Partial<Record<OrderStatus, OrderStatus>> = {
      Pending: 'Confirmed',
      Confirmed: 'Preparing',
      Preparing: 'ReadyForPickup',
    };
    const next = nextStatus[order.status];
    if (next && this.cartService.updateOrderStatus(order.id, next)) this.refreshOrders();
  }

  assignDelivery(order: Order, partnerEmail: string): void {
    const partnerIsApproved = this.approvedDeliveryPartners.some(
      (partner) => partner.email.toLowerCase() === partnerEmail.toLowerCase()
    );
    if (partnerIsApproved && this.cartService.assignDeliveryPartner(order.id, partnerEmail)) {
      this.refreshOrders();
    }
  }

  setActiveMenu(key: string): void {
    this.activeMenu = key;
  }

  formatCurrency(num: number): string {
    return 'Rs. ' + Math.round(Number(num)).toLocaleString('en-PK');
  }

  orderStatusBadge(status: string): string {
    switch (status) {
      case 'Delivered':
        return 'bg-success';
      case 'Shipped':
      case 'OutForDelivery':
        return 'bg-info';
      case 'Pending':
      case 'Confirmed':
      case 'Preparing':
      case 'ReadyForPickup':
      case 'Assigned':
      case 'PickedUp':
        return 'bg-warning text-dark';
      case 'Failed':
      case 'Cancelled':
        return 'bg-danger';
      default:
        return 'bg-secondary';
    }
  }

  userRoleBadge(role: string): string {
    switch (role) {
      case 'Admin':
        return 'bg-danger';
      case 'Manager':
        return 'bg-warning text-dark';
      case 'User':
        return 'bg-primary';
      default:
        return 'bg-secondary';
    }
  }

  getGrowthClass(value: number): string {
    return value >= 0 ? 'text-success' : 'text-danger';
  }

  getGrowthIcon(value: number): string {
    return value >= 0 ? 'bi-arrow-up' : 'bi-arrow-down';
  }

  applyOrderFilter(): void {
    this.filteredOrders = this.recentOrders.filter((o) => {
      const matchesSearch = o.customer.toLowerCase().includes(this.orderSearchTerm.toLowerCase().trim()) || o.product.toLowerCase().includes(this.orderSearchTerm.toLowerCase().trim());
      const matchesStatus = this.orderStatusFilter === 'All' || o.status === this.orderStatusFilter;
      return matchesSearch && matchesStatus;
    });
  }

  resetOrderFilter(): void {
    this.orderSearchTerm = '';
    this.orderStatusFilter = 'All';
    this.applyOrderFilter();
  }

  applyUserFilter(): void {
    this.filteredUsers = this.users.filter((u) => {
      const matchesSearch = u.name.toLowerCase().includes(this.userSearchTerm.toLowerCase().trim()) || u.email.toLowerCase().includes(this.userSearchTerm.toLowerCase().trim());
      const matchesRole = this.userRoleFilter === 'All' || u.role === this.userRoleFilter;
      return matchesSearch && matchesRole;
    });
  }


  toggleUserStatus(user: User): void {
    user.status = user.status === 'Active' ? 'Inactive' : 'Active';
  }

  deleteUser(id: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.users = this.users.filter((u) => u.id !== id);
      this.applyUserFilter();
    }
  }

  logout(): void {
    if (confirm('Are you sure you want to logout?')) {
      this.auth.logout();
      this.router.navigate(['/login']);
    }
  }
}
