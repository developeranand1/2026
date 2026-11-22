import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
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

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss'
})
export class HeroComponent implements OnInit, OnDestroy {
  private router = inject(Router);

  activeSlideIndex = 0;
  private autoPlayInterval: any;

  // Direct Farm-to-Home Order Modal State
  isOrderModalOpen = false;
  selectedProduct = 'दूध (Pure Milk - ₹58/L)';
  orderQuantity = 1;
  orderName = '';
  orderMobile = '';
  orderCity = '';
  orderAddress = '';
  orderSlot = 'सुबह 6:00 AM - 8:00 AM';

  readonly orderProducts = [
    { name: 'दूध (Pure Milk - ₹58/L)', price: 58, unit: 'लीटर', icon: 'bi-droplet-fill' },
    { name: 'दही (Fresh Dahi - ₹70/Kg)', price: 70, unit: 'किलो', icon: 'bi-egg-fill' },
    { name: 'ताज़ा सब्ज़ी बास्केट (Fresh Veggies - ₹199)', price: 199, unit: 'बास्केट (5kg)', icon: 'bi-basket2-fill' },
    { name: 'शुद्ध देसी घी (A2 Desi Ghee - ₹850/Kg)', price: 850, unit: 'किलो', icon: 'bi-fire' },
    { name: 'प्राकृतिक दालें (Organic Pulses - ₹120/Kg)', price: 120, unit: 'किलो', icon: 'bi-flower1' }
  ];

  // Quick Farm Fresh Highlights
  readonly farmFreshItems = [
    { title: 'शुद्ध देसी दूध', price: '₹58/L', icon: 'bi-droplet-fill', color: 'text-warning', query: 'दूध (Pure Milk - ₹58/L)' },
    { title: 'ताज़ा गाढ़ा दही', price: '₹70/kg', icon: 'bi-egg-fill', color: 'text-info', query: 'दही (Fresh Dahi - ₹70/Kg)' },
    { title: 'हरी सब्ज़ी बास्केट', price: '₹199', icon: 'bi-basket2-fill', color: 'text-success', query: 'ताज़ा सब्ज़ी बास्केट (Fresh Veggies - ₹199)' },
    { title: 'देसी बिलौना घी', price: '₹850/kg', icon: 'bi-fire', color: 'text-warning', query: 'शुद्ध देसी घी (A2 Desi Ghee - ₹850/Kg)' }
  ];

  readonly slides: HeroSlide[] = [
    {
      id: 1,
      badgeIcon: 'bi-house-heart-fill',
      badgeText: "🇮🇳 भारत का #1 Farm-to-Home डिजिटल मंच | 100% शुद्धता गारंटी",
      titlePrefix: 'खेत से सीधा आपके घर तक —',
      titleHighlight: 'शुद्ध दूध, ताज़ा दही व हरी सब्जियां',
      description: 'बिना किसी मिलावट, रोज़ सुबह सीधे किसान के खेत से आपके शहर में आपके घर तक। शुद्ध गाय/भैंस का दूध, गाढ़ा दही, मक्खन, जैविक सब्जियां और ताज़ा फल तुरंत ऑर्डर करें।',
      image: 'https://images.unsplash.com/photo-1528750997573-59b89d56f4f7?auto=format&fit=crop&w=1200&q=85',
      altText: 'खेत से सीधे घर शुद्ध दूध, ताज़ा दही व सब्जियां',
      primaryCtaText: '🛒 अभी ताज़ा ऑर्डर करें',
      primaryCtaLink: '#order',
      secondaryCtaText: '🥛 दूध, दही व सब्जियां',
      secondaryCtaLink: '/mandi-rates',
      tag: 'Farm to Doorstep',
      mandiRatePill: '🥛 शुद्ध देसी दूध: ₹58/Ltr | दही: ₹70/kg',
      mandiIcon: 'bi-droplet-fill',
      isDirectOrder: true
    },
    {
      id: 2,
      badgeIcon: 'bi-patch-check-fill',
      badgeText: "🇮🇳 भारत का नं. 1 डिजिटल कृषि एवं मंडी मंच",
      titlePrefix: 'सच्ची मेहनत, सही दाम -',
      titleHighlight: 'सीधे खेत से डिजिटल मंडी तक',
      description: 'देशभर के 50,000+ सत्यापित किसान, 50+ एपीएमसी मंडी भाव, ऑनलाइन आवक टोकन व बिना बिचौलियों के 100% पारदर्शी कृषि व्यापार।',
      image: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=1200&q=85',
      altText: 'Indian Farmer in Sunny Wheat Field',
      primaryCtaText: 'लाइव मंडी भाव देखें',
      primaryCtaLink: '/mandi-rates',
      secondaryCtaText: 'नजदीकी खरीद केंद्र',
      secondaryCtaLink: '/our-centers',
      tag: 'India #1 Platform',
      mandiRatePill: 'गेहूँ (Wheat): ₹2,425/qtl ▲ +2.4%',
      mandiIcon: 'bi-flower1',
      isDirectOrder: false
    },
    {
      id: 3,
      badgeIcon: 'bi-award-fill',
      badgeText: '🏆 100% कम्प्यूटरीकृत तौल व सरकारी MSP खरीद',
      titlePrefix: 'समर्थन मूल्य (MSP) गारंटी,',
      titleHighlight: '24 घंटे में सीधा बैंक DBT',
      description: 'अपने नजदीकी अधिकृत केंद्र पर 4-अंकीय डिजिटल आवक टोकन प्राप्त करें, बिना कतार के सटीक इलेक्ट्रॉनिक तौल करवाएं और पक्की रसीद पाएं।',
      image: 'https://images.unsplash.com/photo-1605000797499-95a51c5269ae?auto=format&fit=crop&w=1200&q=85',
      altText: 'Farmers trading crop produce at Mandi',
      primaryCtaText: 'अधिकृत केंद्र खोजें',
      primaryCtaLink: '/our-centers',
      secondaryCtaText: 'किसान रजिस्ट्रेशन',
      secondaryCtaLink: '/login',
      tag: 'MSP Guarantee',
      mandiRatePill: 'धान / Paddy: ₹2,320/qtl ▲ +1.9%',
      mandiIcon: 'bi-currency-rupee',
      isDirectOrder: false
    },
    {
      id: 4,
      badgeIcon: 'bi-truck-flatbed',
      badgeText: '⚡ फार्म-गेट डायरेक्ट सप्लाई एवं थोक बाज़ार',
      titlePrefix: 'खेत से सीधे खरीदार तक,',
      titleHighlight: 'ताज़ा उपज, तेज़ सप्लाई',
      description: 'थोक व्यापारी, मिलर्स और उपभोक्ता सीधे किसान से शुद्ध ताज़ा अनाज, दालें, फल व जैविक सब्जियां बिना बिचौलिया कमीशन के प्राप्त करें।',
      image: 'https://images.unsplash.com/photo-1610348725531-843dff563e2c?auto=format&fit=crop&w=1200&q=85',
      altText: 'Fresh vibrant organic harvest produce',
      primaryCtaText: 'थोक फसल बाज़ार',
      primaryCtaLink: '/mandi-rates',
      secondaryCtaText: 'लेवी दरें देखें',
      secondaryCtaLink: '/levy-rates',
      tag: 'Direct Trade',
      mandiRatePill: 'सरसों / Mustard: ₹5,650/qtl ▲ +3.2%',
      mandiIcon: 'bi-box-seam',
      isDirectOrder: false
    }
  ];

  readonly quickTags = [
    { label: '🥛 शुद्ध दूध (Milk)', icon: 'bi-cup-hot-fill', query: 'Milk' },
    { label: '🥣 ताज़ा दही (Dahi)', icon: 'bi-egg-fill', query: 'Curd' },
    { label: '🥬 ताज़ा हरी सब्जियां', icon: 'bi-basket2-fill', query: 'Vegetables' },
    { label: '🌾 गेहूँ व दालें', icon: 'bi-flower1', query: 'Wheat' },
    { label: '🍯 शुद्ध देसी घी', icon: 'bi-fire', query: 'Ghee' }
  ];

  ngOnInit(): void {
    this.startAutoPlay();
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        const u = JSON.parse(userStr);
        this.orderName = u.name || '';
        this.orderMobile = u.mobile || '';
        this.orderCity = u.district || '';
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
    }, 6000);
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
    this.activeSlideIndex =
      (this.activeSlideIndex - 1 + this.slides.length) % this.slides.length;
    this.startAutoPlay();
  }

  handlePrimaryCta(slide: HeroSlide): void {
    if (slide.isDirectOrder) {
      this.openQuickOrderModal();
    } else {
      this.router.navigateByUrl(slide.primaryCtaLink);
    }
  }

  openQuickOrderModal(productName?: string): void {
    if (productName) {
      this.selectedProduct = productName;
    }
    this.isOrderModalOpen = true;
    this.stopAutoPlay();
  }

  closeQuickOrderModal(): void {
    this.isOrderModalOpen = false;
    this.startAutoPlay();
  }

  submitDirectOrder(): void {
    if (!this.orderName.trim()) {
      Swal.fire('नाम आवश्यक है', 'कृपया अपना पूरा नाम दर्ज करें', 'warning');
      return;
    }
    if (!this.orderMobile.trim() || this.orderMobile.length < 10) {
      Swal.fire('मोबाइल नंबर आवश्यक है', 'कृपया 10 अंकों का वैध मोबाइल नंबर दर्ज करें', 'warning');
      return;
    }
    if (!this.orderAddress.trim()) {
      Swal.fire('डिलीवरी पता आवश्यक है', 'कृपया अपने घर/दुकान का पूरा पता दर्ज करें', 'warning');
      return;
    }

    const item = this.selectedProduct;
    const qty = this.orderQuantity;
    const name = this.orderName;
    const mobile = this.orderMobile;
    const city = this.orderCity || 'स्थानीय';
    const address = this.orderAddress;
    const slot = this.orderSlot;

    const whatsappText = encodeURIComponent(
      `🛒 *नया Farm-to-Home ऑर्डर (KrisiMarg):*\n` +
      `• *उत्पाद:* ${item}\n` +
      `• *मात्रा:* ${qty}\n` +
      `• *ग्राहक:* ${name} (+91 ${mobile})\n` +
      `• *शहर/पता:* ${city}, ${address}\n` +
      `• *डिलीवरी स्लॉट:* ${slot}\n` +
      `कृपया कल सुबह ताज़ा डिलीवरी कन्फर्म करें।`
    );

    this.closeQuickOrderModal();

    Swal.fire({
      icon: 'success',
      title: 'ऑर्डर दर्ज हो गया! 🎉',
      html: `
        <div class="text-start p-2">
          <p class="mb-2 text-dark">धन्यवाद <strong>${name}</strong> जी! आपका ऑर्डर दर्ज कर लिया गया है।</p>
          <div class="p-2 bg-light rounded-3 border mb-3 small">
            <strong>आइटम:</strong> ${item} (${qty})<br>
            <strong>डिलीवरी स्लॉट:</strong> ${slot}<br>
            <strong>पता:</strong> ${address}, ${city}
          </div>
          <p class="mb-0 text-success fw-bold small">
            <i class="bi bi-patch-check-fill me-1"></i> खेत से ताज़ा सुबह 7 बजे से पहले आपके द्वार पहुंचेगा।
          </p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: '<i class="bi bi-whatsapp me-1"></i> WhatsApp पर अपडेट पाएं',
      cancelButtonText: 'ठीक है',
      confirmButtonColor: '#25D366',
      cancelButtonColor: '#198754'
    }).then((result) => {
      if (result.isConfirmed) {
        window.open(`https://wa.me/918126137013?text=${whatsappText}`, '_blank');
      }
    });
  }

  searchProduct(query: string): void {
    const term = query.trim();
    if (!term) return;
    this.router.navigate(['/mandi-rates'], { queryParams: { search: term } });
  }

  applyTag(tagQuery: string): void {
    if (tagQuery === 'Milk' || tagQuery === 'Curd' || tagQuery === 'Vegetables' || tagQuery === 'Ghee') {
      this.openQuickOrderModal();
      return;
    }
    this.router.navigate(['/mandi-rates'], { queryParams: { category: tagQuery } });
  }
}
