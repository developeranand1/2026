import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { OrderAdminService, ServiceBookingItem } from '../../core/order-admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-service-management',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, CurrencyPipe, DatePipe],
  templateUrl: './service-management.component.html',
  styleUrls: ['./service-management.component.scss']
})
export class ServiceManagementComponent implements OnInit {
  private orderService = inject(OrderAdminService);

  bookings: ServiceBookingItem[] = [];
  selectedBooking: ServiceBookingItem | null = null;
  isLoading = true;

  searchQuery = '';
  selectedType = 'all';
  selectedStatus = 'all';
  emergencyOnly = false;

  showAssignModal = false;
  assignForm = {
    partnerName: '',
    partnerPhone: '',
    vehicleNumber: '',
    estimatedFee: 0,
    status: 'assigned'
  };

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    this.isLoading = true;
    const filters: any = {};
    if (this.selectedType !== 'all') filters.serviceType = this.selectedType;
    if (this.selectedStatus !== 'all') filters.status = this.selectedStatus;
    if (this.emergencyOnly) filters.isEmergency = 'true';
    if (this.searchQuery.trim()) filters.search = this.searchQuery.trim();

    this.orderService.getServiceBookings(filters).subscribe({
      next: (res) => {
        this.bookings = res.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  openAssignModal(booking: ServiceBookingItem): void {
    this.selectedBooking = booking;
    this.assignForm = {
      partnerName: booking.assignedPartner?.name || '',
      partnerPhone: booking.assignedPartner?.phone || '',
      vehicleNumber: booking.assignedPartner?.vehicleNumber || '',
      estimatedFee: booking.estimatedFee || 0,
      status: booking.status === 'pending' ? 'assigned' : booking.status
    };
    this.showAssignModal = true;
  }

  closeAssignModal(): void {
    this.showAssignModal = false;
    this.selectedBooking = null;
  }

  saveAssignment(): void {
    if (!this.selectedBooking) return;

    const payload = {
      status: this.assignForm.status,
      assignedPartner: {
        name: this.assignForm.partnerName,
        phone: this.assignForm.partnerPhone,
        vehicleNumber: this.assignForm.vehicleNumber
      },
      estimatedFee: this.assignForm.estimatedFee
    };

    this.orderService.updateBookingStatus(this.selectedBooking._id, payload).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Booking Updated',
          text: 'Partner assigned and status updated successfully!',
          timer: 1800,
          showConfirmButton: false
        });
        this.closeAssignModal();
        this.loadBookings();
      },
      error: (err) => {
        Swal.fire('Error', err.error?.message || 'Could not update booking', 'error');
      }
    });
  }

  updateStatus(booking: ServiceBookingItem, status: string): void {
    this.orderService.updateBookingStatus(booking._id, { status }).subscribe({
      next: () => {
        booking.status = status as any;
        Swal.fire({
          icon: 'success',
          title: 'Status Updated',
          text: `Booking marked as ${status}`,
          timer: 1500,
          showConfirmButton: false
        });
      },
      error: (err) => {
        Swal.fire('Error', err.error?.message || 'Could not update status', 'error');
      }
    });
  }

  deleteBooking(booking: ServiceBookingItem): void {
    Swal.fire({
      title: 'Delete Booking?',
      text: `Are you sure you want to delete booking #${booking.bookingId}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete'
    }).then((result) => {
      if (result.isConfirmed) {
        this.orderService.deleteBooking(booking._id).subscribe({
          next: () => {
            this.bookings = this.bookings.filter(b => b._id !== booking._id);
            Swal.fire('Deleted!', 'Booking has been deleted.', 'success');
          },
          error: (err) => {
            Swal.fire('Error', err.error?.message || 'Failed to delete', 'error');
          }
        });
      }
    });
  }

  getServiceBadgeClass(type: string): string {
    switch (type) {
      case 'ambulance': return 'bg-danger text-white';
      case 'electrician': return 'bg-warning text-dark';
      case 'bike': return 'bg-info text-white';
      case 'car': return 'bg-primary text-white';
      case 'doctor': return 'bg-success text-white';
      case 'tractor': return 'bg-secondary text-white';
      default: return 'bg-primary text-white';
    }
  }

  getServiceIcon(type: string): string {
    switch (type) {
      case 'ambulance': return 'bi bi-hospital';
      case 'electrician': return 'bi bi-lightning-charge';
      case 'bike': return 'bi bi-bicycle';
      case 'car': return 'bi bi-car-front-fill';
      case 'doctor': return 'bi bi-heart-pulse';
      case 'tractor': return 'bi bi-truck';
      default: return 'bi bi-gear';
    }
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'pending': return 'bg-warning text-dark';
      case 'confirmed': return 'bg-info text-dark';
      case 'assigned': return 'bg-primary text-white';
      case 'completed': return 'bg-success text-white';
      case 'cancelled': return 'bg-danger text-white';
      default: return 'bg-secondary text-white';
    }
  }
}
