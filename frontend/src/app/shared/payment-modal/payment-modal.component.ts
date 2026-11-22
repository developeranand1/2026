import { Component, EventEmitter, Output, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentService } from '../../core/payment.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-payment-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './payment-modal.component.html',
  styleUrl: './payment-modal.component.scss'
})
export class PaymentModalComponent implements OnInit {
  private paymentService = inject(PaymentService);

  @Output() close = new EventEmitter<void>();

  selectedPlan: 'listing' | 'levy' | 'custom' = 'listing';
  fullName = '';
  mobileNumber = '';
  customAmount: number = 500;
  isProcessing = false;

  ngOnInit(): void {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        this.fullName = u.name || '';
        this.mobileNumber = u.mobile || '';
      } catch (e) {}
    }
  }

  get amountToPay(): number {
    if (this.selectedPlan === 'listing') return 99;
    if (this.selectedPlan === 'levy') return 250;
    return this.customAmount || 100;
  }

  async proceedToPayment(): Promise<void> {
    if (!this.fullName.trim()) {
      Swal.fire('आवश्यक', 'कृपया अपना पूरा नाम दर्ज करें', 'warning');
      return;
    }
    if (!this.mobileNumber.trim() || this.mobileNumber.length < 10) {
      Swal.fire('आवश्यक', 'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें', 'warning');
      return;
    }

    this.isProcessing = true;

    try {
      // 1. Get Key ID
      let keyId = '';
      try {
        const keyRes = await this.paymentService.getRazorpayKey().toPromise();
        keyId = keyRes?.keyId || '';
      } catch (e) {
        // Fallback or offline simulation
      }

      // 2. Create Order
      const orderRes = await this.paymentService.createListingOrder(
        this.selectedPlan === 'listing' ? 'Farmer Unlimited Produce Listing' : 'KrisiMarg Marketplace Payment',
        this.fullName,
        this.mobileNumber
      ).toPromise();

      if (!orderRes || !orderRes.order) {
        throw new Error('Order generate nahi ho saka.');
      }

      // 3. Open Checkout
      const user = { name: this.fullName, mobile: this.mobileNumber };
      const response = await this.paymentService.openRazorpayCheckout(
        orderRes.order,
        keyId || orderRes.keyId,
        user,
        'KrisiMarg Secure Payment Portal'
      );

      // 4. Verify & Activate
      await this.paymentService.activateUnlimitedListing({
        razorpay_order_id: response.razorpay_order_id,
        razorpay_payment_id: response.razorpay_payment_id,
        razorpay_signature: response.razorpay_signature,
        name: this.fullName,
        mobile: this.mobileNumber
      }).toPromise();

      this.isProcessing = false;
      this.close.emit();

      Swal.fire({
        icon: 'success',
        title: 'भुगतान सफल! (Payment Successful)',
        html: `<p>आपका भुगतान <strong>₹${this.amountToPay}</strong> सफलतापूर्वक प्राप्त हो गया है।</p>
               <small class="text-muted">Payment ID: ${response.razorpay_payment_id}</small>`,
        confirmButtonColor: '#198754'
      });

    } catch (err: any) {
      this.isProcessing = false;
      if (err?.message === 'PAYMENT_DISMISSED') {
        return;
      }
      Swal.fire({
        icon: 'info',
        title: 'भुगतान गेटवे',
        text: err?.message || 'भुगतान प्रक्रिया पूरी नहीं हो पाई। आप UPI/कार्ड से पुनः प्रयास कर सकते हैं।',
        confirmButtonColor: '#198754'
      });
    }
  }

  onClose(): void {
    this.close.emit();
  }
}
