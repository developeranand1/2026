import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface CreateOrderPayload {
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
  paymentMethod?: string;
  notes?: string;
}

export interface BookServicePayload {
  serviceType: 'electrician' | 'ambulance' | 'bike' | 'doctor' | 'tractor' | string;
  customerName: string;
  customerMobile: string;
  customerEmail?: string;
  city: string;
  address: string;
  preferredTime: string;
  description?: string;
  isEmergency?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class OrderClientService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/orders`;
  private servicesUrl = `${environment.apiUrl}/services`;

  createOrder(payload: CreateOrderPayload): Observable<any> {
    return this.http.post(`${this.apiUrl}/create`, payload);
  }

  bookService(payload: BookServicePayload): Observable<any> {
    return this.http.post(`${this.servicesUrl}/book`, payload);
  }
}
