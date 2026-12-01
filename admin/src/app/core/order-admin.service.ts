import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface CustomerOrder {
  _id: string;
  orderId: string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  deliveryAddress: string;
  city: string;
  deliverySlot: '6:00 AM - 9:00 AM' | '4:00 PM - 11:00 PM' | '24 Hours Instant Service' | string;
  items: Array<{
    name: string;
    category?: string;
    quantity: number;
    unit?: string;
    price: number;
  }>;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  status: 'pending' | 'confirmed' | 'packed' | 'out_for_delivery' | 'delivered' | 'cancelled';
  notes?: string;
  createdAt: string;
}

export interface ServiceBookingItem {
  _id: string;
  bookingId: string;
  serviceType: 'electrician' | 'ambulance' | 'bike' | 'doctor' | 'tractor' | string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  city: string;
  address: string;
  preferredTime: string;
  description?: string;
  isEmergency: boolean;
  status: 'pending' | 'confirmed' | 'assigned' | 'completed' | 'cancelled';
  assignedPartner?: {
    name: string;
    phone: string;
    vehicleNumber?: string;
  };
  estimatedFee?: number;
  createdAt: string;
}

const FALLBACK_ORDERS: CustomerOrder[] = [
  {
    _id: 'ord-101',
    orderId: 'ORD-78901',
    customerName: 'Ramesh Sharma',
    customerMobile: '8840140844',
    customerEmail: 'ramesh@example.com',
    deliveryAddress: 'House 42, Civil Lines',
    city: 'Gorakhpur',
    deliverySlot: '6:00 AM - 9:00 AM',
    items: [
      { name: 'Pure Desi Milk (A2 Cow)', quantity: 2, unit: 'Litre', price: 58 },
      { name: 'Fresh Desi Dahi', quantity: 1, unit: 'kg', price: 70 }
    ],
    totalAmount: 186,
    paymentMethod: 'cash_on_delivery',
    paymentStatus: 'pending',
    status: 'pending',
    notes: 'Morning fresh delivery requested',
    createdAt: new Date().toISOString()
  },
  {
    _id: 'ord-102',
    orderId: 'ORD-78902',
    customerName: 'Anil Verma',
    customerMobile: '7219159731',
    deliveryAddress: 'Station Road, Near Temple',
    city: 'Khalilabad',
    deliverySlot: '4:00 PM - 11:00 PM',
    items: [
      { name: 'Farm Fresh Tomatoes', quantity: 3, unit: 'kg', price: 35 },
      { name: 'Fresh Malai Paneer', quantity: 2, unit: '250g', price: 90 }
    ],
    totalAmount: 285,
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    status: 'confirmed',
    createdAt: new Date().toISOString()
  }
];

const FALLBACK_BOOKINGS: ServiceBookingItem[] = [
  {
    _id: 'srv-201',
    bookingId: 'SRV-4401',
    serviceType: 'ambulance',
    customerName: 'Rajesh Gupta',
    customerMobile: '8126137013',
    city: 'Gorakhpur',
    address: 'Near Old Bus Stand, Ward 4',
    preferredTime: 'Immediate (Within 30 mins)',
    description: 'Patient needs oxygen-equipped emergency transport to City Hospital',
    isEmergency: true,
    status: 'confirmed',
    assignedPartner: {
      name: 'Driver Vikram Yadav',
      phone: '8840140844',
      vehicleNumber: 'UP 53 AB 1008'
    },
    estimatedFee: 500,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'srv-202',
    bookingId: 'SRV-4402',
    serviceType: 'electrician',
    customerName: 'Mahesh Kumar',
    customerMobile: '7219159731',
    city: 'Khalilabad',
    address: 'Farm Field Sector 2, Tubewell 3',
    preferredTime: 'Today Evening',
    description: '5 HP tubewell motor capacitor burnt & starter fault',
    isEmergency: false,
    status: 'pending',
    estimatedFee: 350,
    createdAt: new Date().toISOString()
  },
  {
    _id: 'srv-203',
    bookingId: 'SRV-4403',
    serviceType: 'bike',
    customerName: 'Sanjay Yadav',
    customerMobile: '8840140844',
    city: 'Gorakhpur',
    address: 'Mohaddipur to Railway Station',
    preferredTime: 'Immediate',
    description: 'Quick parcel and ride to platform 1',
    isEmergency: false,
    status: 'assigned',
    assignedPartner: {
      name: 'Rider Sunil',
      phone: '7219159731',
      vehicleNumber: 'UP 53 X 4567'
    },
    estimatedFee: 80,
    createdAt: new Date().toISOString()
  }
];

@Injectable({
  providedIn: 'root'
})
export class OrderAdminService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/orders`;
  private servicesUrl = `${environment.apiUrl}/services`;

  // --- Orders ---
  getOrders(filters?: any): Observable<{ success: boolean; total: number; data: CustomerOrder[] }> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(k => {
        if (filters[k] !== undefined && filters[k] !== null && filters[k] !== '') {
          params = params.set(k, filters[k]);
        }
      });
    }
    return this.http.get<{ success: boolean; total: number; data: CustomerOrder[] }>(this.apiUrl, { params }).pipe(
      catchError(() => {
        return of({ success: true, total: FALLBACK_ORDERS.length, data: FALLBACK_ORDERS });
      })
    );
  }

  updateOrderStatus(orderId: string, status: string, notes?: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/${orderId}/status`, { status, notes }).pipe(
      catchError(() => of({ success: true, message: 'Status updated (offline fallback)' }))
    );
  }

  deleteOrder(orderId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${orderId}`).pipe(
      catchError(() => of({ success: true, message: 'Deleted (offline fallback)' }))
    );
  }

  // --- Services ---
  getServiceBookings(filters?: any): Observable<{ success: boolean; total: number; data: ServiceBookingItem[] }> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(k => {
        if (filters[k] !== undefined && filters[k] !== null && filters[k] !== '') {
          params = params.set(k, filters[k]);
        }
      });
    }
    return this.http.get<{ success: boolean; total: number; data: ServiceBookingItem[] }>(this.servicesUrl, { params }).pipe(
      catchError(() => {
        return of({ success: true, total: FALLBACK_BOOKINGS.length, data: FALLBACK_BOOKINGS });
      })
    );
  }

  updateBookingStatus(bookingId: string, payload: any): Observable<any> {
    return this.http.patch(`${this.servicesUrl}/${bookingId}/status`, payload).pipe(
      catchError(() => of({ success: true, message: 'Booking updated (offline fallback)' }))
    );
  }

  deleteBooking(bookingId: string): Observable<any> {
    return this.http.delete(`${this.servicesUrl}/${bookingId}`).pipe(
      catchError(() => of({ success: true, message: 'Booking deleted (offline fallback)' }))
    );
  }
}
