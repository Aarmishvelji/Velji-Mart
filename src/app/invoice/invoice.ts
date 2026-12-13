import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CartService, OrderRecord } from '../services/cart.service';
import { InvoicePdfService } from '../services/invoice-pdf.service';
import { AuthService } from '../services/auth.service';
import { ProductService } from '../services/product.service';

export interface InvoiceLineItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

@Component({
  selector: 'app-invoice',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './invoice.html',
  styleUrl: './invoice.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Invoice implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly cartService = inject(CartService);
  private readonly invoicePdfService = inject(InvoicePdfService);
  private readonly auth = inject(AuthService);
  private readonly productService = inject(ProductService);

  orderRecord: OrderRecord | null = null;
  accessDenied = true;
  customerName = 'Brahamdagh';
  customerEmail = 'brahamdagh@user.com';
  customerPhone = '+92 300 9876543';
  customerAddress = 'Block 13, Gulshan-e-Iqbal, Karachi, Pakistan';
  deliveryFee = 250;
  discount = 0;
  invoiceNumber = 'INV-9022';
  notes = 'Fresh Food. Natural Living. Thank you for shopping with Velji Mart.';
  orderStatus = 'Confirmed';
  paymentStatus = 'Pending';

  items: InvoiceLineItem[] = [
    { id: 29, name: 'Mozzarella Cheese (150 g)', quantity: 1, price: 380 },
    { id: 33, name: 'Plain Yogurt Dahi (500 g)', quantity: 2, price: 160 },
    { id: 31, name: 'Desi Ghee (200 g)', quantity: 1, price: 480 },
  ];

  invoiceDate = new Date();
  isGenerating = false;

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      const orderId = Number(params['orderId']);
      const order = Number.isSafeInteger(orderId) ? this.cartService.getOrderById(orderId) : undefined;
      if (order && this.canViewOrder(order)) {
        this.loadFromOrder(order);
      }
    });
  }

  private canViewOrder(order: OrderRecord): boolean {
    const user = this.auth.getCurrentUser();
    if (user?.role === 'admin') return true;
    if (user?.role === 'user') {
      return !!order.customerId && order.customerId.toLowerCase() === user.email.toLowerCase();
    }
    if (user || typeof sessionStorage === 'undefined') return false;

    try {
      const ids: unknown = JSON.parse(sessionStorage.getItem('velji-guest-order-ids') ?? '[]');
      return Array.isArray(ids) && ids.includes(order.id);
    } catch {
      return false;
    }
  }

  loadFromOrder(order: OrderRecord): void {
    this.accessDenied = false;
    this.orderRecord = order;
    this.invoiceNumber = `INV-${order.id}`;
    this.customerName = order.customerName;
    this.customerEmail = order.customerId || 'customer@veljimart.com';
    this.customerPhone = order.phone;
    this.customerAddress = order.address + (order.city ? ', ' + order.city : '');
    this.notes = order.notes || 'Fresh Food. Natural Living. Thank you for shopping with Velji Mart.';
    this.orderStatus = order.status;
    this.paymentStatus = order.paymentStatus;
    this.invoiceDate = new Date(order.createdAt);

    this.items = order.items.map((item) => ({
      id: item.productId,
      name: `${item.name} (${item.unit})`,
      quantity: item.quantity,
      price: item.price,
    }));

    const rawSubtotal = this.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
    this.deliveryFee = order.total > rawSubtotal ? order.total - rawSubtotal : (rawSubtotal >= 2500 ? 0 : 250);
  }

  get subtotal(): number {
    return this.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
  }

  get grandTotal(): number {
    return this.subtotal + this.deliveryFee - this.discount;
  }

  addLine(): void {
    this.items.push({ id: Date.now(), name: 'New Item', quantity: 1, price: 0 });
  }

  removeLine(index: number): void {
    this.items.splice(index, 1);
  }

  formatCurrency(value: number): string {
    return 'PKR ' + value.toLocaleString('en-PK');
  }

  downloadPdf(): void {
    this.isGenerating = true;

    const orderToDownload: OrderRecord = this.orderRecord ?? {
      id: parseInt(this.invoiceNumber.replace(/\D/g, '') || '1001', 10),
      customerId: this.customerEmail,
      customerName: this.customerName,
      phone: this.customerPhone,
      address: this.customerAddress,
      city: 'Karachi',
      notes: this.notes,
      items: this.items.map((i) => ({
        productId: i.id,
        name: i.name,
        category: this.productService.getProductById(i.id)?.category ?? 'Other Dairy',
        unit: 'Pack',
        price: i.price,
        quantity: i.quantity,
        stock: 50,
        image: '',
      })),
      total: this.grandTotal,
      paymentMethod: 'COD',
      paymentStatus: this.paymentStatus as 'Pending' | 'Collected',
      createdAt: this.invoiceDate.toISOString(),
      updatedAt: this.invoiceDate.toISOString(),
      status: this.orderStatus as any,
      statusHistory: [],
    };

    setTimeout(() => {
      this.invoicePdfService.downloadOrderPdf(orderToDownload);
      this.isGenerating = false;
    }, 400);
  }

  printInvoice(): void {
    if (typeof window !== 'undefined') {
      window.print();
    }
  }
}