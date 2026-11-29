import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OrderAdminService, CustomerOrder } from '../../core/order-admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-order-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, CurrencyPipe, DatePipe],
  templateUrl: './order-management.component.html',
  styleUrls: ['./order-management.component.scss']
})
export class OrderManagementComponent implements OnInit {
  private orderService = inject(OrderAdminService);

  orders: CustomerOrder[] = [];
  selectedOrder: CustomerOrder | null = null;
  isLoading = true;

  searchQuery = '';
  selectedStatus = 'all';
  selectedSlot = 'all';

  showDetailModal = false;

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    const filters: any = {};
    if (this.selectedStatus !== 'all') filters.status = this.selectedStatus;
    if (this.selectedSlot !== 'all') filters.deliverySlot = this.selectedSlot;
    if (this.searchQuery.trim()) filters.search = this.searchQuery.trim();

    this.orderService.getOrders(filters).subscribe({
      next: (res) => {
        this.orders = res.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  viewOrder(order: CustomerOrder): void {
    this.selectedOrder = order;
    this.showDetailModal = true;
  }

  closeDetailModal(): void {
    this.showDetailModal = false;
    this.selectedOrder = null;
  }

  updateStatus(order: CustomerOrder, newStatus: string): void {
    this.orderService.updateOrderStatus(order._id, newStatus).subscribe({
      next: () => {
        order.status = newStatus as any;
        Swal.fire({
          toast: true,
          position: 'top-end',
          icon: 'success',
          title: `Order #${order.orderId} status updated to ${newStatus}`,
          showConfirmButton: false,
          timer: 2000
        });
      },
      error: (err) => {
        Swal.fire('Error', err?.error?.message || 'Failed to update order status', 'error');
      }
    });
  }

  deleteOrder(order: CustomerOrder): void {
    Swal.fire({
      title: 'Delete Order?',
      text: `Are you sure you want to delete order #${order.orderId}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Yes, Delete'
    }).then((res) => {
      if (res.isConfirmed) {
        this.orderService.deleteOrder(order._id).subscribe({
          next: () => {
            this.orders = this.orders.filter(o => o._id !== order._id);
            Swal.fire('Deleted!', 'Order has been removed.', 'success');
          }
        });
      }
    });
  }

  openWhatsApp(order: CustomerOrder): void {
    const text = encodeURIComponent(
      `Hello ${order.customerName}, regarding your KrisiMarg Order #${order.orderId} (${order.deliverySlot}). Your order is ${order.status}. Total: ₹${order.totalAmount}.`
    );
    window.open(`https://wa.me/91${order.customerMobile.replace(/\D/g, '')}?text=${text}`, '_blank');
  }
}
