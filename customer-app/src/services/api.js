import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

const CUSTOMER_TOKEN_KEY = '@krisimarg_store_cust_token';
const CUSTOMER_USER_KEY = '@krisimarg_store_cust_user';
const LOCAL_ORDERS_KEY = '@krisimarg_local_orders';
const LOCAL_BOOKINGS_KEY = '@krisimarg_local_bookings';

export const CustomerAuthService = {
  async saveAuth(token, user) {
    if (token) await AsyncStorage.setItem(CUSTOMER_TOKEN_KEY, token);
    if (user) await AsyncStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(user));
  },

  async getToken() {
    return await AsyncStorage.getItem(CUSTOMER_TOKEN_KEY);
  },

  async getUser() {
    const data = await AsyncStorage.getItem(CUSTOMER_USER_KEY);
    return data ? JSON.parse(data) : null;
  },

  async clearAuth() {
    await AsyncStorage.removeItem(CUSTOMER_TOKEN_KEY);
    await AsyncStorage.removeItem(CUSTOMER_USER_KEY);
  },

  async login(identifier, password) {
    const res = await fetch(`${API_BASE_URL}/store/customers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Login failed. Please check credentials.');
    await this.saveAuth(json.token, json.data);
    return json;
  },

  async register(data) {
    const res = await fetch(`${API_BASE_URL}/store/customers/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        phone: data.phone,
        email: data.email,
        password: data.password,
        address: data.address || '',
        city: data.city || '',
        pincode: data.pincode || '',
        location: data.location || {}
      })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Registration failed');
    if (json.token && json.data) {
      await this.saveAuth(json.token, json.data);
    }
    return json;
  },

  async updateLocation(payload) {
    try {
      const res = await fetch(`${API_BASE_URL}/store/customers/location`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (res.ok && json.data) {
        await AsyncStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(json.data));
      }
      return json;
    } catch (e) {
      return null;
    }
  },

  async addAddress(payload) {
    const res = await fetch(`${API_BASE_URL}/store/customers/addresses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not save address');
    if (json.data) await AsyncStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(json.data));
    return json;
  },

  async updateAddress(addressId, payload) {
    const res = await fetch(`${API_BASE_URL}/store/customers/addresses/${addressId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not update address');
    if (json.data) await AsyncStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(json.data));
    return json;
  },

  async deleteAddress(addressId, customerId, phone) {
    const res = await fetch(
      `${API_BASE_URL}/store/customers/addresses/${addressId}?customerId=${encodeURIComponent(customerId || '')}&phone=${encodeURIComponent(phone || '')}`,
      { method: 'DELETE' }
    );
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not delete address');
    if (json.data) await AsyncStorage.setItem(CUSTOMER_USER_KEY, JSON.stringify(json.data));
    return json;
  }
};

export const StoreBootstrapService = {
  async getBootstrap() {
    const res = await fetch(`${API_BASE_URL}/store/bootstrap`);
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.message || 'Failed to load dynamic store configuration');
    }
    return json.data;
  }
};

export const CheckoutPaymentService = {
  async createRazorpayOrder(amount, customerName, customerMobile) {
    const res = await fetch(`${API_BASE_URL}/store/checkout/create-razorpay-order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount, customerName, customerMobile })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not initialize online payment');
    return json;
  },

  async verifyRazorpayPayment(payload) {
    const res = await fetch(`${API_BASE_URL}/store/checkout/verify-razorpay-payment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Payment verification failed');
    return json;
  }
};

export const CustomerOrderService = {
  async saveLocalOrder(order) {
    try {
      const existing = await this.getLocalOrders();
      const updated = [order, ...existing.filter(o => o.orderId !== order.orderId)].slice(0, 30);
      await AsyncStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(updated));
    } catch (e) {}
  },

  async getLocalOrders() {
    try {
      const str = await AsyncStorage.getItem(LOCAL_ORDERS_KEY);
      return str ? JSON.parse(str) : [];
    } catch (e) {
      return [];
    }
  },

  async createOrder(payload) {
    const res = await fetch(`${API_BASE_URL}/orders/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not place order');
    if (json.data) await this.saveLocalOrder(json.data);
    return json;
  },

  async getMyOrders(mobile) {
    if (!mobile) return { success: true, data: [] };
    const res = await fetch(`${API_BASE_URL}/orders?customerMobile=${encodeURIComponent(mobile)}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not load orders');
    return json;
  }
};

export const CustomerServiceBookingService = {
  async saveLocalBooking(booking) {
    try {
      const existing = await this.getLocalBookings();
      const updated = [booking, ...existing.filter(b => b.bookingId !== booking.bookingId)].slice(0, 30);
      await AsyncStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(updated));
    } catch (e) {}
  },

  async getLocalBookings() {
    try {
      const str = await AsyncStorage.getItem(LOCAL_BOOKINGS_KEY);
      return str ? JSON.parse(str) : [];
    } catch (e) {
      return [];
    }
  },

  async bookService(payload) {
    const res = await fetch(`${API_BASE_URL}/services/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not book service');
    if (json.data) await this.saveLocalBooking(json.data);
    return json;
  },

  async getMyBookings(mobile) {
    if (!mobile) return { success: true, data: [] };
    const res = await fetch(`${API_BASE_URL}/services?customerMobile=${encodeURIComponent(mobile)}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not load bookings');
    return json;
  }
};
