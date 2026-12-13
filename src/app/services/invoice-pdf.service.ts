import { Injectable } from '@angular/core';
import { jsPDF } from 'jspdf';
import { OrderRecord } from './cart.service';

@Injectable({ providedIn: 'root' })
export class InvoicePdfService {
  generatePdf(order: OrderRecord): jsPDF {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const pageWidth = 210;
    const pageHeight = 297;
    const margin = 14;
    const contentWidth = pageWidth - margin * 2;

    // Header banner with Velji Mart Forest Green
    doc.setFillColor(16, 69, 38);
    doc.rect(0, 0, pageWidth, 28, 'F');

    // Brand Name & Tagline
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('VELJI MART', margin, 13);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text('Fresh Food. Natural Living.  •  Karachi, Sindh, Pakistan', margin, 20);

    // Invoice Meta Right-aligned on top banner
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(`INVOICE: #INV-${order.id}`, pageWidth - margin, 12, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    const dateFormatted = new Date(order.createdAt).toLocaleDateString('en-PK', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    doc.text(`Order Date: ${dateFormatted}`, pageWidth - margin, 19, { align: 'right' });

    let y = 36;

    // Information Card: Bill To & Order Details
    doc.setFillColor(245, 249, 245);
    doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'F');
    doc.setDrawColor(215, 232, 218);
    doc.roundedRect(margin, y, contentWidth, 38, 2, 2, 'S');

    // Section Titles
    doc.setTextColor(16, 69, 38);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.text('DELIVER & BILL TO:', margin + 5, y + 7);
    doc.text('ORDER & PAYMENT DETAILS:', margin + contentWidth / 2 + 5, y + 7);

    // Left Column: Customer Details
    doc.setTextColor(45, 55, 45);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Customer Name: ${order.customerName}`, margin + 5, y + 14);
    doc.text(`Contact Phone: ${order.phone || 'N/A'}`, margin + 5, y + 19);
    doc.text(`Delivery Address: ${order.address || 'Karachi, Pakistan'}`, margin + 5, y + 24, {
      maxWidth: contentWidth / 2 - 10,
    });
    if (order.notes) {
      doc.text(`Special Notes: ${order.notes}`, margin + 5, y + 33, {
        maxWidth: contentWidth / 2 - 10,
      });
    }

    // Right Column: Order Details
    const rightColX = margin + contentWidth / 2 + 5;
    doc.text(`Payment Method: Cash on Delivery (COD)`, rightColX, y + 14);
    doc.text(`Payment Status: ${order.paymentStatus} (Due upon delivery)`, rightColX, y + 19);
    doc.text(`Current Status: ${order.status}`, rightColX, y + 24);
    doc.text(`Delivery Zone: Karachi Express Hub`, rightColX, y + 29);

    y += 44;

    // Table Header
    doc.setFillColor(220, 238, 225);
    doc.rect(margin, y, contentWidth, 8, 'F');

    doc.setTextColor(16, 69, 38);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text('#', margin + 3, y + 5.5);
    doc.text('Product Description', margin + 12, y + 5.5);
    doc.text('Pack / Unit', margin + 88, y + 5.5);
    doc.text('Unit Price', margin + 120, y + 5.5, { align: 'right' });
    doc.text('Qty', margin + 142, y + 5.5, { align: 'right' });
    doc.text('Total (PKR)', margin + contentWidth - 4, y + 5.5, { align: 'right' });

    y += 8;

    // Table Rows
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(30, 40, 30);
    let calculatedSubtotal = 0;

    order.items.forEach((item, idx) => {
      const lineTotal = item.price * item.quantity;
      calculatedSubtotal += lineTotal;

      // Handle multi-page overflow
      if (y > pageHeight - 55) {
        doc.addPage();
        y = 20;
      }

      if (idx % 2 === 1) {
        doc.setFillColor(250, 253, 250);
        doc.rect(margin, y, contentWidth, 7, 'F');
      }

      doc.setFontSize(8);
      doc.text(String(idx + 1), margin + 3, y + 5);
      const displayName = item.selectedWeight ? `${item.name} (${item.selectedWeight})` : item.name;
      doc.text(displayName, margin + 12, y + 5, { maxWidth: 72 });
      doc.text(item.unit || 'Standard Pack', margin + 88, y + 5);
      doc.text(`Rs. ${item.price.toLocaleString('en-PK')}`, margin + 120, y + 5, { align: 'right' });
      doc.text(String(item.quantity), margin + 142, y + 5, { align: 'right' });
      doc.text(`Rs. ${lineTotal.toLocaleString('en-PK')}`, margin + contentWidth - 4, y + 5, { align: 'right' });

      doc.setDrawColor(230, 238, 230);
      doc.line(margin, y + 7, margin + contentWidth, y + 7);

      y += 7;
    });

    y += 5;
    const deliveryFee = order.total - calculatedSubtotal > 0
      ? order.total - calculatedSubtotal
      : (calculatedSubtotal >= 2500 ? 0 : 250);

    // Totals Box (Right aligned)
    const totalsWidth = 76;
    const totalsX = margin + contentWidth - totalsWidth;
    doc.setFillColor(245, 249, 245);
    doc.roundedRect(totalsX, y, totalsWidth, 30, 2, 2, 'F');
    doc.setDrawColor(215, 232, 218);
    doc.roundedRect(totalsX, y, totalsWidth, 30, 2, 2, 'S');

    doc.setFontSize(8.5);
    doc.setTextColor(50, 60, 50);
    doc.text('Subtotal:', totalsX + 5, y + 6.5);
    doc.text(`Rs. ${calculatedSubtotal.toLocaleString('en-PK')}`, totalsX + totalsWidth - 5, y + 6.5, { align: 'right' });

    doc.text('Delivery Fee:', totalsX + 5, y + 13);
    doc.text(
      deliveryFee === 0 ? 'FREE' : `Rs. ${deliveryFee.toLocaleString('en-PK')}`,
      totalsX + totalsWidth - 5,
      y + 13,
      { align: 'right' }
    );

    doc.text('Discount:', totalsX + 5, y + 19.5);
    doc.text('Rs. 0', totalsX + totalsWidth - 5, y + 19.5, { align: 'right' });

    doc.setDrawColor(16, 69, 38);
    doc.line(totalsX + 5, y + 22, totalsX + totalsWidth - 5, y + 22);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(16, 69, 38);
    doc.text('Total Payable (COD):', totalsX + 5, y + 27.5);
    doc.text(`Rs. ${order.total.toLocaleString('en-PK')}`, totalsX + totalsWidth - 5, y + 27.5, { align: 'right' });

    // Customer Support Box (Left aligned alongside totals)
    const supportWidth = contentWidth - totalsWidth - 6;
    doc.setFillColor(250, 252, 250);
    doc.roundedRect(margin, y, supportWidth, 30, 2, 2, 'F');
    doc.setDrawColor(220, 235, 222);
    doc.roundedRect(margin, y, supportWidth, 30, 2, 2, 'S');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(16, 69, 38);
    doc.text('CUSTOMER SUPPORT & HELP', margin + 5, y + 6.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(70, 80, 70);
    doc.text('Helpline / WhatsApp: +92 300 1234567', margin + 5, y + 13);
    doc.text('Email: contact@veljimart.com  •  support@veljimart.com', margin + 5, y + 18);
    doc.text('Please verify package condition before paying cash to rider.', margin + 5, y + 23);
    doc.text('Thank you for choosing 100% natural living with Velji Mart.', margin + 5, y + 27.5);

    // Official Computer-Generated Footer
    const footerY = pageHeight - 10;
    doc.setFontSize(7.5);
    doc.setTextColor(120, 130, 120);
    doc.text(
      'This is an official computer-generated invoice for VELJI MART Karachi operations. No physical signature is required.',
      pageWidth / 2,
      footerY,
      { align: 'center' }
    );

    return doc;
  }

  downloadOrderPdf(order: OrderRecord): boolean {
    try {
      const doc = this.generatePdf(order);
      const filename = `VELJI-MART-Invoice-ORDER${order.id}.pdf`;

      const blob = doc.output('blob');
      if (typeof window !== 'undefined') {
        const nav = window.navigator as unknown as { msSaveOrOpenBlob?: (blob: Blob, name: string) => boolean };
        if (typeof nav.msSaveOrOpenBlob === 'function') {
          nav.msSaveOrOpenBlob(blob, filename);
          return true;
        }

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.rel = 'noopener';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        setTimeout(() => URL.revokeObjectURL(url), 60000);
      }
      return true;
    } catch (e) {
      console.error('Invoice PDF generation error:', e);
      return false;
    }
  }
}

