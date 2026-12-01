import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  StoreAdminService,
  StoreCategory,
  StoreSubcategory,
  StoreProduct,
  StoreServiceItem,
  StoreConfig
} from '../../core/store-admin.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-store-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe],
  templateUrl: './store-catalog.component.html',
  styleUrls: ['./store-catalog.component.scss']
})
export class StoreCatalogComponent implements OnInit {
  private storeService = inject(StoreAdminService);
  private route = inject(ActivatedRoute);

  activeTab: 'products' | 'categories' | 'services' | 'customers' | 'settings' = 'products';
  isLoading = false;
  isUploading = false;
  isSavingConfig = false;

  categories: StoreCategory[] = [];
  products: StoreProduct[] = [];
  services: StoreServiceItem[] = [];
  customers: any[] = [];
  customerSearch = '';
  config: StoreConfig | null = null;

  productSearch = '';
  filterCategory = 'all';

  // Product Modal
  showProductModal = false;
  isEditProduct = false;
  editingProductId = '';
  productForm: StoreProduct = this.emptyProductForm();
  galleryUrlInput = '';

  // Category Modal
  showCatModal = false;
  isEditCat = false;
  editingCatId = '';
  catForm: StoreCategory = {
    name: '',
    hindiName: '',
    description: '',
    image: '',
    iconFamily: 'MaterialCommunityIcons',
    iconName: 'storefront-outline',
    displayOrder: 0,
    isActive: true
  };

  // Subcategory Modal
  showSubModal = false;
  isEditSub = false;
  editingSubId = '';
  subForm: StoreSubcategory = {
    name: '',
    hindiName: '',
    category: '',
    description: '',
    image: '',
    iconName: 'tag-outline',
    displayOrder: 0,
    isActive: true
  };

  // Service Modal
  showSrvModal = false;
  isEditSrv = false;
  editingSrvId = '';
  srvForm: StoreServiceItem = {
    serviceType: '',
    title: '',
    hindiTitle: '',
    tag: '24/7 SERVICE',
    description: '',
    baseCharge: 0,
    chargeLabel: 'Pay After Service',
    iconFamily: 'MaterialCommunityIcons',
    iconName: 'tools',
    color: '#0284c7',
    image: '',
    isEmergencyDefault: false,
    isActive: true,
    displayOrder: 0
  };

  readonly VECTOR_ICONS = [
    { label: 'Storefront', name: 'storefront-outline' },
    { label: 'Milk / Dairy', name: 'cup-water' },
    { label: 'Leaf / Veggies', name: 'leaf' },
    { label: 'Food / Ghee', name: 'food-variant' },
    { label: 'Seeds / Pulses', name: 'seed-outline' },
    { label: 'Fruit / Apple', name: 'food-apple-outline' },
    { label: 'Electrician Flash', name: 'flash-alert' },
    { label: 'Tools / Repair', name: 'tools' },
    { label: 'Motorbike', name: 'motorbike' },
    { label: 'Car / Cab', name: 'car' },
    { label: 'Medical / Ambulance', name: 'ambulance' },
    { label: 'Doctor Stethoscope', name: 'stethoscope' }
  ];

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['tab'] && ['products', 'categories', 'services', 'customers', 'settings'].includes(params['tab'])) {
        this.activeTab = params['tab'];
      }
    });
    this.loadAllData();
  }

  emptyProductForm(): StoreProduct {
    return {
      name: '',
      hindiName: '',
      brand: 'KrisiMarg Fresh',
      sku: '',
      category: '',
      subcategory: '',
      unit: '1 kg',
      mrp: 0,
      sellingPrice: 0,
      stockQuantity: 100,
      isInStock: true,
      maxOrderQty: 20,
      deliveryTime: '15 mins',
      badgeText: 'FARM FRESH',
      image: '',
      images: [],
      description: '',
      highlights: '',
      shelfLife: '',
      isFeatured: false,
      isActive: true,
      displayOrder: 0
    };
  }

  loadAllData(): void {
    this.isLoading = true;
    this.storeService.getCategories().subscribe({
      next: res => {
        this.categories = res.data || [];
      }
    });
    this.storeService.getProducts().subscribe({
      next: res => {
        this.products = res.data || [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
    this.storeService.getServices().subscribe({
      next: res => {
        this.services = res.data || [];
      }
    });
    this.storeService.getAdminConfig().subscribe({
      next: res => {
        if (res.data) {
          this.config = res.data;
        }
      }
    });
    this.loadCustomers();
  }

  loadCustomers(): void {
    this.storeService.getCustomers(this.customerSearch.trim()).subscribe({
      next: res => {
        this.customers = res.data || [];
      }
    });
  }

  toggleCustomer(c: any): void {
    this.storeService.toggleCustomerStatus(c._id).subscribe({
      next: res => {
        c.isActive = res.data?.isActive;
        Swal.fire({ icon: 'success', title: res.message, timer: 1300, showConfirmButton: false });
      }
    });
  }

  deleteCustomerRecord(c: any): void {
    Swal.fire({
      title: 'Delete Customer?',
      text: `Remove registered customer "${c.name}" (${c.phone})?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33'
    }).then(r => {
      if (r.isConfirmed) {
        this.storeService.deleteCustomer(c._id).subscribe({
          next: () => this.loadCustomers()
        });
      }
    });
  }

  get availableSubcategoriesForProduct(): StoreSubcategory[] {
    if (!this.productForm.category) return [];
    const cat = this.categories.find(c => c._id === this.productForm.category);
    return cat?.subcategories || [];
  }

  get filteredProducts(): StoreProduct[] {
    return this.products.filter(p => {
      const catId = typeof p.category === 'object' ? p.category?._id : p.category;
      const matchesCat = this.filterCategory === 'all' || catId === this.filterCategory;
      const q = this.productSearch.trim().toLowerCase();
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.hindiName || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q);
      return matchesCat && matchesQ;
    });
  }

  get computedDiscountPreview(): number {
    const mrp = Number(this.productForm.mrp || 0);
    const sp = Number(this.productForm.sellingPrice || 0);
    if (mrp > sp && sp > 0) {
      return Math.round(((mrp - sp) / mrp) * 100);
    }
    return 0;
  }

  private assignTargetImage(url: string, target: 'product' | 'category' | 'subcategory' | 'service' | 'banner'): void {
    if (target === 'product') {
      this.productForm.image = url;
      if (!this.productForm.images) this.productForm.images = [];
      if (!this.productForm.images.includes(url)) {
        this.productForm.images.unshift(url);
      }
    } else if (target === 'category') {
      this.catForm.image = url;
    } else if (target === 'subcategory') {
      this.subForm.image = url;
    } else if (target === 'service') {
      this.srvForm.image = url;
    } else if (target === 'banner' && this.config) {
      this.config.promoBannerImage = url;
    }
  }

  private compressImageDataUrl(rawDataUrl: string, maxDim = 900): Promise<string> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    });
  }

  // ============== CLOUDINARY IMAGE UPLOAD HELPER ==============
  onImageFileSelected(event: any, target: 'product' | 'category' | 'subcategory' | 'service' | 'banner'): void {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      Swal.fire('File Too Large', 'Please choose an image smaller than 10MB.', 'warning');
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const rawStr = reader.result as string;
      event.target.value = '';
      this.isUploading = true;
      const compressedStr = await this.compressImageDataUrl(rawStr);

      this.storeService.uploadImage(compressedStr).subscribe({
        next: res => {
          this.isUploading = false;
          const finalUrl = res.url || compressedStr;
          this.assignTargetImage(finalUrl, target);
          Swal.fire({
            icon: 'success',
            title: 'Image Ready!',
            text: res.message || 'Image uploaded and attached.',
            timer: 1400,
            showConfirmButton: false
          });
        },
        error: () => {
          this.isUploading = false;
          this.assignTargetImage(compressedStr, target);
          Swal.fire({
            icon: 'info',
            title: 'Attached Locally',
            text: 'Cloudinary offline — compressed image attached directly.',
            timer: 1600,
            showConfirmButton: false
          });
        }
      });
    };
  }

  // ============== PRODUCT CRUD ==============
  openAddProduct(): void {
    this.isEditProduct = false;
    this.editingProductId = '';
    this.productForm = this.emptyProductForm();
    if (this.categories.length > 0) {
      this.productForm.category = this.categories[0]._id;
    }
    this.showProductModal = true;
  }

  openEditProduct(p: StoreProduct): void {
    this.isEditProduct = true;
    this.editingProductId = p._id || '';
    this.productForm = {
      ...p,
      category: typeof p.category === 'object' ? p.category?._id : p.category,
      subcategory: typeof p.subcategory === 'object' ? p.subcategory?._id : p.subcategory,
      images: p.images ? [...p.images] : p.image ? [p.image] : []
    };
    this.showProductModal = true;
  }

  addGalleryImageUrl(): void {
    const url = this.galleryUrlInput.trim();
    if (!url) return;
    if (!this.productForm.images) this.productForm.images = [];
    if (!this.productForm.image) this.productForm.image = url;
    this.productForm.images.push(url);
    this.galleryUrlInput = '';
  }

  removeGalleryImage(idx: number): void {
    if (!this.productForm.images) return;
    const removed = this.productForm.images.splice(idx, 1)[0];
    if (this.productForm.image === removed) {
      this.productForm.image = this.productForm.images[0] || '';
    }
  }

  saveProduct(): void {
    if (!this.productForm.name.trim() || !this.productForm.sellingPrice || !this.productForm.image.trim()) {
      Swal.fire('Missing Fields', 'Product Name, Selling Price, and Primary Image are required.', 'warning');
      return;
    }

    const obs = this.isEditProduct
      ? this.storeService.updateProduct(this.editingProductId, this.productForm)
      : this.storeService.createProduct(this.productForm);

    obs.subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: this.isEditProduct ? 'Product Updated' : 'Product Added',
          text: 'Changes are live on the Customer App!',
          timer: 1600,
          showConfirmButton: false
        });
        this.showProductModal = false;
        this.loadAllData();
      },
      error: err => {
        Swal.fire('Error', err.error?.message || 'Failed to save product', 'error');
      }
    });
  }

  deleteProduct(p: StoreProduct): void {
    if (!p._id) return;
    Swal.fire({
      title: 'Delete Product?',
      text: `Remove "${p.name}" from Customer Store?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      confirmButtonText: 'Delete'
    }).then(res => {
      if (res.isConfirmed) {
        this.storeService.deleteProduct(p._id!).subscribe({
          next: () => {
            this.products = this.products.filter(x => x._id !== p._id);
            Swal.fire('Deleted', 'Product removed from store.', 'success');
          }
        });
      }
    });
  }

  // ============== CATEGORY & SUBCATEGORY CRUD ==============
  openAddCategory(): void {
    this.isEditCat = false;
    this.editingCatId = '';
    this.catForm = {
      name: '',
      hindiName: '',
      description: '',
      image: '',
      iconFamily: 'MaterialCommunityIcons',
      iconName: 'storefront-outline',
      displayOrder: this.categories.length + 1,
      isActive: true
    };
    this.showCatModal = true;
  }

  openEditCategory(cat: StoreCategory): void {
    this.isEditCat = true;
    this.editingCatId = cat._id || '';
    this.catForm = { ...cat };
    this.showCatModal = true;
  }

  saveCategory(): void {
    if (!this.catForm.name.trim()) {
      Swal.fire('Required', 'Category Name is required.', 'warning');
      return;
    }
    const obs = this.isEditCat
      ? this.storeService.updateCategory(this.editingCatId, this.catForm)
      : this.storeService.createCategory(this.catForm);

    obs.subscribe({
      next: () => {
        Swal.fire({ icon: 'success', title: 'Category Saved', timer: 1400, showConfirmButton: false });
        this.showCatModal = false;
        this.loadAllData();
      },
      error: err => Swal.fire('Error', err.error?.message || 'Failed to save category', 'error')
    });
  }

  deleteCategory(cat: StoreCategory): void {
    if (!cat._id) return;
    Swal.fire({
      title: 'Delete Category?',
      text: `Delete "${cat.name}" and its subcategories?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33'
    }).then(res => {
      if (res.isConfirmed) {
        this.storeService.deleteCategory(cat._id!).subscribe({
          next: () => {
            this.loadAllData();
            Swal.fire('Deleted', 'Category deleted.', 'success');
          }
        });
      }
    });
  }

  openAddSubcategory(cat: StoreCategory): void {
    this.isEditSub = false;
    this.editingSubId = '';
    this.subForm = {
      name: '',
      hindiName: '',
      category: cat._id || '',
      description: '',
      image: cat.image || '',
      iconName: 'tag-outline',
      displayOrder: (cat.subcategories?.length || 0) + 1,
      isActive: true
    };
    this.showSubModal = true;
  }

  openEditSubcategory(sub: StoreSubcategory): void {
    this.isEditSub = true;
    this.editingSubId = sub._id || '';
    this.subForm = {
      ...sub,
      category: typeof sub.category === 'object' ? sub.category?._id : sub.category
    };
    this.showSubModal = true;
  }

  saveSubcategory(): void {
    if (!this.subForm.name.trim() || !this.subForm.category) {
      Swal.fire('Required', 'Subcategory Name and Parent Category are required.', 'warning');
      return;
    }
    const obs = this.isEditSub
      ? this.storeService.updateSubcategory(this.editingSubId, this.subForm)
      : this.storeService.createSubcategory(this.subForm);

    obs.subscribe({
      next: () => {
        Swal.fire({ icon: 'success', title: 'Subcategory Saved', timer: 1400, showConfirmButton: false });
        this.showSubModal = false;
        this.loadAllData();
      },
      error: err => Swal.fire('Error', err.error?.message || 'Failed to save subcategory', 'error')
    });
  }

  deleteSubcategory(sub: StoreSubcategory): void {
    if (!sub._id) return;
    this.storeService.deleteSubcategory(sub._id).subscribe({
      next: () => this.loadAllData()
    });
  }

  // ============== SERVICES CATALOG CRUD ==============
  openAddService(): void {
    this.isEditSrv = false;
    this.editingSrvId = '';
    this.srvForm = {
      serviceType: '',
      title: '',
      hindiTitle: '',
      tag: '24/7 SERVICE',
      description: '',
      baseCharge: 99,
      chargeLabel: 'Visit ₹99',
      iconFamily: 'MaterialCommunityIcons',
      iconName: 'tools',
      color: '#0284c7',
      image: '',
      isEmergencyDefault: false,
      isActive: true,
      displayOrder: this.services.length + 1
    };
    this.showSrvModal = true;
  }

  openEditService(srv: StoreServiceItem): void {
    this.isEditSrv = true;
    this.editingSrvId = srv._id || '';
    this.srvForm = { ...srv };
    this.showSrvModal = true;
  }

  saveServiceItem(): void {
    if (!this.srvForm.title.trim() || !this.srvForm.serviceType.trim()) {
      Swal.fire('Required', 'Service Type slug and Title are required.', 'warning');
      return;
    }
    const payload = {
      ...this.srvForm,
      serviceType: this.srvForm.serviceType.toLowerCase().replace(/[^a-z0-9-_]/g, '')
    };
    const obs = this.isEditSrv
      ? this.storeService.updateService(this.editingSrvId, payload)
      : this.storeService.createService(payload);

    obs.subscribe({
      next: () => {
        Swal.fire({ icon: 'success', title: 'Service Saved', timer: 1400, showConfirmButton: false });
        this.showSrvModal = false;
        this.loadAllData();
      },
      error: err => Swal.fire('Error', err.error?.message || 'Failed to save service', 'error')
    });
  }

  deleteServiceItem(srv: StoreServiceItem): void {
    if (!srv._id) return;
    Swal.fire({
      title: 'Delete Service?',
      text: `Remove "${srv.title}" from Customer App?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33'
    }).then(res => {
      if (res.isConfirmed) {
        this.storeService.deleteService(srv._id!).subscribe({
          next: () => this.loadAllData()
        });
      }
    });
  }

  // ============== PAYMENT GATEWAYS & CONFIG ==============
  addDeliverySlot(): void {
    if (!this.config) return;
    this.config.deliverySlots.push({
      id: `slot_${Date.now()}`,
      label: 'Custom Slot',
      time: '10:00 AM - 2:00 PM',
      icon: 'clock-outline',
      isExpress: false,
      isActive: true
    });
  }

  removeDeliverySlot(idx: number): void {
    this.config?.deliverySlots.splice(idx, 1);
  }

  addPaymentGateway(): void {
    if (!this.config) return;
    this.config.paymentGateways.push({
      id: `gw_${Date.now()}`,
      code: 'upi',
      title: 'New Payment Option',
      subtitle: 'Fast Digital Payment',
      icon: 'lightning-bolt',
      color: '#16a34a',
      isEnabled: true,
      upiId: '',
      merchantName: 'KrisiMarg Fresh',
      publicKey: '',
      secretKey: '',
      mode: 'live',
      instructions: '',
      extraFee: 0,
      displayOrder: this.config.paymentGateways.length + 1
    });
  }

  removePaymentGateway(idx: number): void {
    this.config?.paymentGateways.splice(idx, 1);
  }

  addHelpline(): void {
    if (!this.config) return;
    this.config.helplines.push({
      label: 'Support Desk',
      display: '+91 ',
      raw: '91',
      whatsappEnabled: true,
      isActive: true
    });
  }

  removeHelpline(idx: number): void {
    this.config?.helplines.splice(idx, 1);
  }

  saveStoreConfig(): void {
    if (!this.config) return;
    this.isSavingConfig = true;
    this.storeService.updateConfig(this.config).subscribe({
      next: res => {
        this.isSavingConfig = false;
        this.config = res.data;
        Swal.fire({
          icon: 'success',
          title: 'Settings Published!',
          text: 'Payment gateways, delivery fees, slots, and helplines are live on Customer App.',
          timer: 2000,
          showConfirmButton: false
        });
      },
      error: err => {
        this.isSavingConfig = false;
        Swal.fire('Error', err.error?.message || 'Failed to update store config', 'error');
      }
    });
  }

  clearAllTestingData(): void {
    Swal.fire({
      title: 'Delete All Testing Data?',
      text: 'This removes all sample/testing products, categories & subcategories so you can add real products cleanly (deleted items will NOT come back automatically).',
      icon: 'warning',
      showDenyButton: true,
      showCancelButton: true,
      confirmButtonColor: '#dc2626',
      denyButtonColor: '#b91c1c',
      confirmButtonText: 'Clear Products & Categories',
      denyButtonText: 'Clear Products + Test Orders'
    }).then(result => {
      if (result.isConfirmed || result.isDenied) {
        const clearOrders = result.isDenied;
        this.storeService.clearTestingData(clearOrders).subscribe({
          next: res => {
            this.products = [];
            this.categories = [];
            Swal.fire('Cleared!', res.message || 'Testing data deleted permanently.', 'success');
          },
          error: err => Swal.fire('Error', err.error?.message || 'Failed to clear testing data', 'error')
        });
      }
    });
  }

  restoreDefaultSamples(): void {
    this.storeService.restoreSampleData().subscribe({
      next: () => {
        this.loadAllData();
        Swal.fire({ icon: 'success', title: 'Sample Data Restored', timer: 1400, showConfirmButton: false });
      }
    });
  }

  setRecommendedRazorpayCodGateways(): void {
    if (!this.config) return;
    this.config.paymentGateways = [
      {
        id: 'gw_razorpay',
        code: 'razorpay',
        title: 'Razorpay Online (UPI / Cards / NetBanking)',
        subtitle: 'Pay via PhonePe, GPay, Paytm, Debit/Credit Card or NetBanking',
        icon: 'credit-card-outline',
        color: '#0284c7',
        isEnabled: true,
        upiId: '',
        merchantName: this.config.storeName || 'KrisiMarg Fresh',
        publicKey: 'rzp_test_TilkpmSAP3Z4bk',
        secretKey: 'KKjSc6A5UnuAJk0b9BtEeOzh',
        mode: 'test',
        instructions: 'Secured Instant Payment via Razorpay Gateway',
        extraFee: 0,
        displayOrder: 1
      },
      {
        id: 'gw_cod',
        code: 'cod',
        title: 'Cash on Delivery (COD)',
        subtitle: 'Pay cash or QR at doorstep after delivery',
        icon: 'cash',
        color: '#d97706',
        isEnabled: true,
        upiId: '',
        merchantName: this.config.storeName || 'KrisiMarg Fresh',
        publicKey: '',
        secretKey: '',
        mode: 'live',
        instructions: 'Pay to delivery partner upon order arrival',
        extraFee: 0,
        displayOrder: 2
      }
    ];
    this.saveStoreConfig();
  }
}
