import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

export interface StoreSubcategory {
  _id?: string;
  name: string;
  hindiName?: string;
  slug?: string;
  category: string | any;
  description?: string;
  image?: string;
  iconName?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface StoreCategory {
  _id?: string;
  name: string;
  hindiName?: string;
  slug?: string;
  description?: string;
  image?: string;
  iconFamily?: string;
  iconName?: string;
  displayOrder?: number;
  isActive?: boolean;
  subcategories?: StoreSubcategory[];
}

export interface StoreProduct {
  _id?: string;
  name: string;
  hindiName?: string;
  brand?: string;
  sku?: string;
  category?: string | any;
  categoryName?: string;
  subcategory?: string | any;
  subcategoryName?: string;
  unit: string;
  mrp: number;
  sellingPrice: number;
  discountPercent?: number;
  stockQuantity?: number;
  isInStock?: boolean;
  maxOrderQty?: number;
  deliveryTime?: string;
  badgeText?: string;
  image: string;
  images?: string[];
  description?: string;
  highlights?: string;
  shelfLife?: string;
  isFeatured?: boolean;
  isActive?: boolean;
  displayOrder?: number;
}

export interface StoreServiceItem {
  _id?: string;
  serviceType: string;
  title: string;
  hindiTitle?: string;
  tag?: string;
  description?: string;
  baseCharge?: number;
  chargeLabel?: string;
  iconFamily?: string;
  iconName?: string;
  color?: string;
  image?: string;
  isEmergencyDefault?: boolean;
  isActive?: boolean;
  displayOrder?: number;
}

export interface PaymentGatewayItem {
  id: string;
  code: string;
  title: string;
  subtitle?: string;
  icon?: string;
  color?: string;
  isEnabled: boolean;
  upiId?: string;
  merchantName?: string;
  publicKey?: string;
  secretKey?: string;
  mode?: 'test' | 'live';
  instructions?: string;
  extraFee?: number;
  displayOrder?: number;
}

export interface StoreConfig {
  storeName: string;
  deliveryTimeHeading: string;
  defaultCity: string;
  promoBadge: string;
  promoTitle: string;
  promoSubtitle: string;
  promoBannerImage?: string;
  deliveryFee: number;
  freeDeliveryAbove: number;
  minOrderAmount: number;
  deliverySlots: { id: string; label: string; time: string; icon?: string; isExpress?: boolean; isActive: boolean }[];
  paymentGateways: PaymentGatewayItem[];
  helplines: { label: string; display: string; raw: string; whatsappEnabled?: boolean; isActive: boolean }[];
}

@Injectable({
  providedIn: 'root'
})
export class StoreAdminService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private baseUrl = `${environment.apiUrl}/store`;

  private getAuthHeaders() {
    const token = this.authService.getToken();
    return {
      headers: new HttpHeaders({
        Authorization: `Bearer ${token}`
      })
    };
  }

  uploadImage(imageStr: string, folder = 'krisimarg_store'): Observable<{ success: boolean; url: string; message?: string }> {
    return this.http.post<any>(`${this.baseUrl}/upload-image`, { imageStr, folder }, this.getAuthHeaders());
  }

  // Categories
  getCategories(): Observable<{ success: boolean; data: StoreCategory[] }> {
    return this.http.get<any>(`${this.baseUrl}/categories`);
  }
  createCategory(data: StoreCategory): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/categories`, data, this.getAuthHeaders());
  }
  updateCategory(id: string, data: Partial<StoreCategory>): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/categories/${id}`, data, this.getAuthHeaders());
  }
  deleteCategory(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/categories/${id}`, this.getAuthHeaders());
  }

  // Subcategories
  createSubcategory(data: StoreSubcategory): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/subcategories`, data, this.getAuthHeaders());
  }
  updateSubcategory(id: string, data: Partial<StoreSubcategory>): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/subcategories/${id}`, data, this.getAuthHeaders());
  }
  deleteSubcategory(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/subcategories/${id}`, this.getAuthHeaders());
  }

  // Products
  getProducts(): Observable<{ success: boolean; data: StoreProduct[] }> {
    return this.http.get<any>(`${this.baseUrl}/products`);
  }
  createProduct(data: StoreProduct): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/products`, data, this.getAuthHeaders());
  }
  updateProduct(id: string, data: Partial<StoreProduct>): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/products/${id}`, data, this.getAuthHeaders());
  }
  deleteProduct(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/products/${id}`, this.getAuthHeaders());
  }

  // Services Catalog
  getServices(): Observable<{ success: boolean; data: StoreServiceItem[] }> {
    return this.http.get<any>(`${this.baseUrl}/services`);
  }
  createService(data: StoreServiceItem): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/services`, data, this.getAuthHeaders());
  }
  updateService(id: string, data: Partial<StoreServiceItem>): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/services/${id}`, data, this.getAuthHeaders());
  }
  deleteService(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/services/${id}`, this.getAuthHeaders());
  }

  // Store Config & Payment Gateways
  getAdminConfig(): Observable<{ success: boolean; data: StoreConfig }> {
    return this.http.get<any>(`${this.baseUrl}/admin/config`, this.getAuthHeaders());
  }
  updateConfig(data: StoreConfig): Observable<{ success: boolean; data: StoreConfig; message?: string }> {
    return this.http.put<any>(`${this.baseUrl}/config`, data, this.getAuthHeaders());
  }

  // Registered App Customers
  getCustomers(search = ''): Observable<{ success: boolean; count: number; data: any[] }> {
    const q = search ? `?search=${encodeURIComponent(search)}` : '';
    return this.http.get<any>(`${this.baseUrl}/customers${q}`, this.getAuthHeaders());
  }
  toggleCustomerStatus(id: string): Observable<any> {
    return this.http.patch<any>(`${this.baseUrl}/customers/${id}/toggle`, {}, this.getAuthHeaders());
  }
  deleteCustomer(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/customers/${id}`, this.getAuthHeaders());
  }

  clearTestingData(clearOrders = false): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/clear-test-data?clearOrders=${clearOrders}`, this.getAuthHeaders());
  }

  restoreSampleData(): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/restore-sample-data`, {}, this.getAuthHeaders());
  }
}
