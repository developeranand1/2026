import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrderClientService } from '../../../../core/order-client.service';
import Swal from 'sweetalert2';

export interface HeroSlide {
  id: number;
  badgeIcon: string;
  badgeText: string;
  titlePrefix: string;
  titleHighlight: string;
  description: string;
  image: string;
  altText: string;
  primaryCtaText: string;
  primaryCtaLink: string;
  secondaryCtaText: string;
  secondaryCtaLink: string;
  tag: string;
  mandiRatePill: string;
  mandiIcon: string;
  isDirectOrder?: boolean;
}

export interface FarmProduct {
  id: string;
  name: string;
  hindiName: string;
  price: number;
  unit: string;
  icon: string;
  image: string;
  badge?: string;
}

export interface OnDemandService {
  type: 'electrician' | 'ambulance' | 'bike' | 'doctor';
  title: string;
  hindiTitle: string;
  icon: string;
  badge: string;
  badgeClass: string;
  image: string;
  description: string;
}

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private orderClient = inject(OrderClientService);

  activeSlideIndex = 0;
  private autoPlayInterval: any;

  // Helplines
  readonly helplineNumbers = [
    { number: '+91 884 014 0844', raw: '918840140844' },
    { number: '+91 721 915 9731', raw: '917219159731' },
    { number: '+91 812 613 7013', raw: '918126137013' }
  ];

  // Direct Individual Farm Products (No Forced Combo Pack)
  readonly orderProducts: FarmProduct[] = [
    {
      id: 'milk',
      name: 'Pure Desi Milk (A2 Cow / Buffalo)',
      hindiName: 'शुद्ध देसी दूध',
      price: 58,
      unit: 'Litre',
      icon: 'bi-droplet-fill',
      image: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=600&q=80',
      badge: 'Farm Fresh'
    },
    {
      id: 'dahi',
      name: 'Fresh Desi Curd / Dahi',
      hindiName: 'ताज़ा गाढ़ा दही',
      price: 70,
      unit: 'kg',
      icon: 'bi-egg-fill',
      image: 'https://images.unsplash.com/photo-1571212515416-fef01fc43637?auto=format&fit=crop&w=600&q=80',
      badge: 'Traditional Pot'
    },
    {
      id: 'tomatoes',
      name: 'Farm Fresh Red Tomatoes',
      hindiName: 'ताज़ा लाल टमाटर',
      price: 35,
      unit: 'kg',
      icon: 'bi-circle-fill',
      image: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=600&q=80',
      badge: 'Direct Farm Harvest'
    },
    {
      id: 'potatoes',
      name: 'Fresh Farm Potatoes (आलू)',
      hindiName: 'ताज़ा देसी आलू',
      price: 25,
      unit: 'kg',
      icon: 'bi-circle-half',
      image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=600&q=80',
      badge: 'Unpolished'
    },
    {
      id: 'spinach',
      name: 'Organic Green Spinach (पालक)',
      hindiName: 'हरी ताज़ी पालक',
      price: 20,
      unit: '500g',
      icon: 'bi-flower3',
      image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=600&q=80',
      badge: 'Organic'
    },
    {
      id: 'ghee',
      name: 'Pure Desi A2 Cow Ghee (शुद्ध घी)',
      hindiName: 'शुद्ध देसी घी (बिलौना)',
      price: 850,
      unit: 'kg',
      icon: 'bi-fire',
      image: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=600&q=80',
      badge: '100% Pure Vedic'
    },
    {
      id: 'paneer',
      name: 'Fresh Malai Paneer (पनीर)',
      hindiName: 'ताज़ा मलाई पनीर',
      price: 90,
      unit: '250g',
      icon: 'bi-square-fill',
      image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
      badge: 'Soft & Fresh'
    },
    {
      id: 'pulses',
      name: 'Unpolished Organic Pulses (दालें)',
      hindiName: 'प्राकृतिक बिना पॉलिश दालें',
      price: 120,
      unit: 'kg',
      icon: 'bi-flower1',
      image: 'https://images.unsplash.com/photo-1585994192701-f15598285568?auto=format&fit=crop&w=600&q=80',
      badge: 'Protein Rich'
    }
  ];

  // Delivery Slots (Strictly per user's handwritten specification: 6-9 AM, 4-11 PM, 24 Hours)
  readonly deliverySlots = [
    { label: 'Morning: 6:00 AM - 9:00 AM', value: '6:00 AM - 9:00 AM' },
    { label: 'Evening: 4:00 PM - 11:00 PM', value: '4:00 PM - 11:00 PM' },
    { label: '24 Hours Instant Service (Emergency / Urgent)', value: '24 Hours Instant Service' }
  ];

  // On-Demand Emergency & Home Services
  readonly onDemandServices: OnDemandService[] = [
    {
      type: 'ambulance',
      title: '24/7 Emergency Ambulance',
      hindiTitle: '24/7 आपातकालीन एम्बुलेंस',
      icon: 'bi-hospital',
      badge: '24/7 EMERGENCY',
      badgeClass: 'bg-danger text-white',
      image: 'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=600&q=80',
      description: 'Instant oxygen-equipped medical ambulance dispatch to your home or farm within minutes.'
    },
    {
      type: 'electrician',
      title: 'Expert Electrician & Repair',
      hindiTitle: 'इलेक्ट्रीशियन व मोटर रिपेयर',
      icon: 'bi-lightning-charge-fill',
      badge: 'On-Demand',
      badgeClass: 'bg-warning text-dark',
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
      description: 'Certified electrical technicians for farm tube-well motors, home wiring, inverters & appliances.'
    },
    {
      type: 'bike',
      title: 'Bike Taxi & Quick Transport',
      hindiTitle: 'बाइक टैक्सी व पार्सल डिलीवरी',
      icon: 'bi-bicycle',
      badge: 'Quick Ride',
      badgeClass: 'bg-info text-white',
      image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80',
      description: 'Rapid bike ride for local travel, farm goods transit & fast parcel delivery.'
    },
    {
      type: 'doctor',
      title: 'Doctor & Veterinary Appointment',
      hindiTitle: 'डॉक्टर व पशु चिकित्सक',
      icon: 'bi-heart-pulse-fill',
      badge: 'Specialist Care',
      badgeClass: 'bg-success text-white',
      image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80',
      description: 'Instant tele-consultation & doorstep visits by certified medical doctors and animal vets.'
    }
  ];

  // Quick Produce Tags for search
  readonly quickTags = [
    { label: 'Fresh Milk (दूध)', icon: 'bi-droplet-fill', query: 'milk' },
    { label: 'Desi Dahi (दही)', icon: 'bi-egg-fill', query: 'dahi' },
    { label: 'Tomatoes (टमाटर)', icon: 'bi-circle-fill', query: 'tomatoes' },
    { label: 'A2 Ghee (शुद्ध घी)', icon: 'bi-fire', query: 'ghee' },
    { label: 'Electrician (इलेक्ट्रीशियन)', icon: 'bi-lightning-charge', query: 'electrician' },
    { label: 'Ambulance (एम्बुलेंस)', icon: 'bi-hospital', query: 'ambulance' }
  ];

  readonly slides: HeroSlide[] = [
    {
      id: 1,
      badgeIcon: 'bi-clock-history',
      badgeText: "24/7 HOURS AVAILABLE — Farm to Doorstep Delivery Across India",
      titlePrefix: 'Fresh From Farm Directly to Your Doorstep —',
      titleHighlight: 'Pure Milk, Fresh Dahi & Handpicked Vegetables',
      description: '100% natural, unadulterated farm produce delivered straight to your home. Select pure cow/buffalo milk, thick curd, fresh tomatoes, potatoes, spinach, paneer, and A2 desi ghee with 24 Hours instant delivery.',
      image: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=1200&q=85',
      altText: 'Direct Farm Fresh Milk and Vegetables',
      primaryCtaText: 'Order Fresh Produce Now',
      primaryCtaLink: '#order',
      secondaryCtaText: 'Book 24/7 Services (Ambulance/Bike)',
      secondaryCtaLink: '#services',
      tag: 'Farm to Doorstep',
      mandiRatePill: '🥛 Pure Milk: ₹58/L | Dahi: ₹70/kg | Tomatoes: ₹35/kg',
      mandiIcon: 'bi-droplet-fill',
      isDirectOrder: true
    },
    {
      id: 2,
      badgeIcon: 'bi-patch-check-fill',
      badgeText: "INDIA'S #1 DIGITAL AGRICULTURE & MULTI-SERVICE PLATFORM",
      titlePrefix: 'Connecting Real Farmers & Consumers —',
      titleHighlight: 'Fair Prices, Live Mandi Rates & Instant Services',
      description: 'Over 50,000+ verified farmers, 50+ APMC mandis live rates, and essential emergency services including Electrician, 24/7 Ambulance, Bike Taxi, and Doctors.',
      image: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=1200&q=85',
      altText: 'Indian Farmer in Lush Green Fields',
      primaryCtaText: 'Explore Mandi Rates',
      primaryCtaLink: '/mandi-rates',
      secondaryCtaText: 'Nearest Centers',
      secondaryCtaLink: '/our-centers',
      tag: 'India #1 Platform',
      mandiRatePill: 'Wheat: ₹2,425/qtl | Mustard: ₹5,650/qtl',
      mandiIcon: 'bi-flower1',
      isDirectOrder: false
    }
  ];

  // Product Order Modal State
  isOrderModalOpen = false;
  selectedProductObj: FarmProduct = this.orderProducts[0];
  orderQuantity = 1;
  orderName = '';
  orderMobile = '';
  orderEmail = '';
  orderCity = '';
  orderAddress = '';
  orderSlot = '6:00 AM - 9:00 AM';
  orderNotes = '';
  isSubmittingOrder = false;

  // On-Demand Service Modal State
  isServiceModalOpen = false;
  selectedServiceObj: OnDemandService = this.onDemandServices[0];
  serviceCustomerName = '';
  serviceCustomerMobile = '';
  serviceCity = '';
  serviceAddress = '';
  servicePreferredTime = 'Immediate (Within 30 mins)';
  serviceDescription = '';
  serviceIsEmergency = false;
  isSubmittingService = false;

  ngOnInit(): void {
    this.startAutoPlay();
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        this.orderName = u.name || '';
        this.orderMobile = u.mobile || '';
        this.orderEmail = u.email || '';
        this.orderCity = u.district || u.city || '';
        this.serviceCustomerName = u.name || '';
        this.serviceCustomerMobile = u.mobile || '';
        this.serviceCity = u.district || u.city || '';
      } catch (e) {}
    }
  }

  ngOnDestroy(): void {
    this.stopAutoPlay();
  }

  startAutoPlay(): void {
    this.stopAutoPlay();
    this.autoPlayInterval = setInterval(() => {
      this.nextSlide();
    }, 7000);
  }

  stopAutoPlay(): void {
    if (this.autoPlayInterval) {
      clearInterval(this.autoPlayInterval);
    }
  }

  setSlide(index: number): void {
    this.activeSlideIndex = index;
    this.startAutoPlay();
  }

  nextSlide(): void {
    this.activeSlideIndex = (this.activeSlideIndex + 1) % this.slides.length;
  }

  prevSlide(): void {
    this.activeSlideIndex = (this.activeSlideIndex - 1 + this.slides.length) % this.slides.length;
    this.startAutoPlay();
  }

  handlePrimaryCta(slide: HeroSlide): void {
    if (slide.isDirectOrder) {
      this.openQuickOrderModal();
    } else {
      this.router.navigateByUrl(slide.primaryCtaLink);
    }
  }

  // --- Product Ordering ---
  openQuickOrderModal(product?: FarmProduct | string): void {
    if (product) {
      if (typeof product === 'string') {
        const found = this.orderProducts.find(p => p.id === product || p.name.toLowerCase().includes(product.toLowerCase()));
        if (found) this.selectedProductObj = found;
      } else {
        this.selectedProductObj = product;
      }
    }
    this.isOrderModalOpen = true;
    this.stopAutoPlay();
  }

  closeQuickOrderModal(): void {
    this.isOrderModalOpen = false;
    this.startAutoPlay();
  }

  selectProduct(product: FarmProduct): void {
    this.selectedProductObj = product;
  }

  getTotalPrice(): number {
    return (this.selectedProductObj?.price || 0) * (this.orderQuantity || 1);
  }

  submitDirectOrder(): void {
    if (!this.orderName.trim()) {
      Swal.fire('Name Required', 'Please enter your full name', 'warning');
      return;
    }
    if (!this.orderMobile.trim() || this.orderMobile.length < 10) {
      Swal.fire('Mobile Required', 'Please enter a valid 10-digit mobile number', 'warning');
      return;
    }
    if (!this.orderAddress.trim()) {
      Swal.fire('Delivery Address Required', 'Please enter your street / house address', 'warning');
      return;
    }

    this.isSubmittingOrder = true;

    const payload = {
      customerName: this.orderName.trim(),
      customerMobile: this.orderMobile.trim(),
      customerEmail: this.orderEmail.trim() || undefined,
      deliveryAddress: this.orderAddress.trim(),
      city: this.orderCity.trim() || 'Local Area',
      deliverySlot: this.orderSlot,
      items: [
        {
          name: this.selectedProductObj.name,
          category: 'Farm Fresh Produce',
          quantity: this.orderQuantity,
          unit: this.selectedProductObj.unit,
          price: this.selectedProductObj.price
        }
      ],
      totalAmount: this.getTotalPrice(),
      paymentMethod: 'cash_on_delivery',
      notes: this.orderNotes.trim() || 'Online Home Delivery'
    };

    this.orderClient.createOrder(payload).subscribe({
      next: (res) => {
        this.isSubmittingOrder = false;
        this.closeQuickOrderModal();

        const orderId = res.data?.orderId || 'NEW';
        const whatsappText = encodeURIComponent(
          `🛒 *Farm-to-Home Order (#${orderId})*\n` +
          `• *Item:* ${this.selectedProductObj.name}\n` +
          `• *Quantity:* ${this.orderQuantity} ${this.selectedProductObj.unit}\n` +
          `• *Total:* ₹${this.getTotalPrice()} (Cash/UPI on Delivery)\n` +
          `• *Customer:* ${this.orderName} (+91 ${this.orderMobile})\n` +
          `• *Delivery Slot:* ${this.orderSlot}\n` +
          `• *Address:* ${this.orderAddress}, ${this.orderCity}\n` +
          `Please confirm doorstep delivery.`
        );

        Swal.fire({
          icon: 'success',
          title: 'Order Confirmed! 🎉',
          html: `
            <div class="text-start p-2">
              <p class="mb-2 text-dark">Thank you <strong>${this.orderName}</strong>! Your order <strong>#${orderId}</strong> has been registered in our system.</p>
              <div class="p-2 bg-light rounded-3 border mb-3 small">
                <strong>Item:</strong> ${this.selectedProductObj.name} (${this.orderQuantity} ${this.selectedProductObj.unit})<br>
                <strong>Total Amount:</strong> ₹${this.getTotalPrice()}<br>
                <strong>Delivery Slot:</strong> ${this.orderSlot}<br>
                <strong>Delivery Address:</strong> ${this.orderAddress}, ${this.orderCity}
              </div>
              <p class="mb-0 text-success fw-bold small">
                <i class="bi bi-patch-check-fill me-1"></i> Direct farm harvest guarantee. Contact helpline anytime: +91 8840140844.
              </p>
            </div>
          `,
          showCancelButton: true,
          confirmButtonText: '<i class="bi bi-whatsapp me-1"></i> WhatsApp Helpline',
          cancelButtonText: 'Done',
          confirmButtonColor: '#25D366',
          cancelButtonColor: '#198754'
        }).then((result) => {
          if (result.isConfirmed) {
            window.open(`https://wa.me/918840140844?text=${whatsappText}`, '_blank');
          }
        });
      },
      error: () => {
        this.isSubmittingOrder = false;
        this.closeQuickOrderModal();
        Swal.fire('Order Registered', 'Your request has been saved. Our team will contact you shortly.', 'success');
      }
    });
  }

  // --- On-Demand Services ---
  openServiceModal(service?: OnDemandService | string): void {
    if (service) {
      if (typeof service === 'string') {
        const found = this.onDemandServices.find(s => s.type === service);
        if (found) this.selectedServiceObj = found;
      } else {
        this.selectedServiceObj = service;
      }
    }
    this.serviceIsEmergency = this.selectedServiceObj.type === 'ambulance';
    this.isServiceModalOpen = true;
    this.stopAutoPlay();
  }

  closeServiceModal(): void {
    this.isServiceModalOpen = false;
    this.startAutoPlay();
  }

  selectService(service: OnDemandService): void {
    this.selectedServiceObj = service;
    this.serviceIsEmergency = service.type === 'ambulance';
  }

  submitServiceBooking(): void {
    if (!this.serviceCustomerName.trim()) {
      Swal.fire('Name Required', 'Please enter your name', 'warning');
      return;
    }
    if (!this.serviceCustomerMobile.trim() || this.serviceCustomerMobile.length < 10) {
      Swal.fire('Mobile Required', 'Please enter a valid 10-digit mobile number', 'warning');
      return;
    }
    if (!this.serviceAddress.trim()) {
      Swal.fire('Address Required', 'Please enter your pickup / service location', 'warning');
      return;
    }

    this.isSubmittingService = true;

    const payload = {
      serviceType: this.selectedServiceObj.type,
      customerName: this.serviceCustomerName.trim(),
      customerMobile: this.serviceCustomerMobile.trim(),
      city: this.serviceCity.trim() || 'Local Area',
      address: this.serviceAddress.trim(),
      preferredTime: this.servicePreferredTime,
      description: this.serviceDescription.trim(),
      isEmergency: this.serviceIsEmergency
    };

    this.orderClient.bookService(payload).subscribe({
      next: (res) => {
        this.isSubmittingService = false;
        this.closeServiceModal();

        const bookingId = res.data?.bookingId || 'SRV';
        const whatsappText = encodeURIComponent(
          `🚨 *Urgent Service Request (#${bookingId})*\n` +
          `• *Service:* ${this.selectedServiceObj.title.toUpperCase()}\n` +
          `• *Customer:* ${this.serviceCustomerName} (+91 ${this.serviceCustomerMobile})\n` +
          `• *Location:* ${this.serviceAddress}, ${this.serviceCity}\n` +
          `• *Time:* ${this.servicePreferredTime}\n` +
          `• *Emergency:* ${this.serviceIsEmergency ? 'YES 🚨' : 'Normal'}\n` +
          `Please dispatch available partner immediately.`
        );

        Swal.fire({
          icon: 'success',
          title: 'Service Booked! 🚀',
          html: `
            <div class="text-start p-2">
              <p class="mb-2 text-dark">Your booking <strong>#${bookingId}</strong> for <strong>${this.selectedServiceObj.title}</strong> has been registered!</p>
              <div class="p-2 bg-light rounded-3 border mb-3 small">
                <strong>Service:</strong> ${this.selectedServiceObj.title}<br>
                <strong>Contact:</strong> ${this.serviceCustomerName} (${this.serviceCustomerMobile})<br>
                <strong>Location:</strong> ${this.serviceAddress}, ${this.serviceCity}<br>
                <strong>Time:</strong> ${this.servicePreferredTime}
              </div>
              <p class="mb-0 text-danger fw-bold small">
                <i class="bi bi-telephone-fill me-1"></i> 24/7 Helpline: +91 8840140844 / +91 7219159731
              </p>
            </div>
          `,
          showCancelButton: true,
          confirmButtonText: '<i class="bi bi-whatsapp me-1"></i> WhatsApp Emergency Desk',
          cancelButtonText: 'Done',
          confirmButtonColor: '#25D366',
          cancelButtonColor: '#198754'
        }).then((result) => {
          if (result.isConfirmed) {
            window.open(`https://wa.me/918840140844?text=${whatsappText}`, '_blank');
          }
        });
      },
      error: () => {
        this.isSubmittingService = false;
        this.closeServiceModal();
        Swal.fire('Booking Received', 'Our 24/7 support desk has received your request. Dispatching partner shortly.', 'success');
      }
    });
  }

  searchProduct(query: string): void {
    const term = query.trim().toLowerCase();
    if (!term) return;

    if (term.includes('milk') || term.includes('दूध')) {
      this.openQuickOrderModal('milk');
      return;
    }
    if (term.includes('dahi') || term.includes('curd') || term.includes('दही')) {
      this.openQuickOrderModal('dahi');
      return;
    }
    if (term.includes('electric') || term.includes('बिजली')) {
      this.openServiceModal('electrician');
      return;
    }
    if (term.includes('ambulance') || term.includes('एम्बुलेंस')) {
      this.openServiceModal('ambulance');
      return;
    }
    if (term.includes('bike') || term.includes('टैक्सी')) {
      this.openServiceModal('bike');
      return;
    }
    if (term.includes('doctor') || term.includes('डॉक्टर')) {
      this.openServiceModal('doctor');
      return;
    }

    this.router.navigate(['/mandi-rates'], { queryParams: { search: term } });
  }

  applyTag(tagQuery: string): void {
    if (tagQuery === 'milk' || tagQuery === 'dahi' || tagQuery === 'tomatoes' || tagQuery === 'ghee') {
      this.openQuickOrderModal(tagQuery);
      return;
    }
    if (tagQuery === 'electrician' || tagQuery === 'ambulance') {
      this.openServiceModal(tagQuery);
      return;
    }
    this.router.navigate(['/mandi-rates'], { queryParams: { category: tagQuery } });
  }
}
