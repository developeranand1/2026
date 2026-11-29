import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../config';

const CUSTOMER_TOKEN_KEY = '@krisimarg_cust_token';
const CUSTOMER_USER_KEY = '@krisimarg_cust_user';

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
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password, mobile: identifier, email: identifier })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Login failed. Please check credentials.');
    await this.saveAuth(json.token, json.data);
    return json;
  },

  async register(data) {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name,
        mobile: data.mobile,
        email: data.email || `${data.mobile}@krisimarg.com`,
        password: data.password,
        role: 'buyer',
        address: data.address || '',
        city: data.city || ''
      })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Registration failed');
    if (json.token && json.data) {
      await this.saveAuth(json.token, json.data);
    }
    return json;
  }
};

export const CustomerOrderService = {
  async createOrder(payload) {
    const res = await fetch(`${API_BASE_URL}/orders/create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not place order');
    return json;
  },

  async getMyOrders(mobile) {
    const query = mobile ? `?customerMobile=${encodeURIComponent(mobile)}` : '';
    const res = await fetch(`${API_BASE_URL}/orders${query}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not load orders');
    return json;
  }
};

export const ProductService = {
  async getProducts() {
    try {
      const res = await fetch(`${API_BASE_URL}/crops?status=active`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Failed to fetch products');
      return json.data || [];
    } catch (e) {
      return [];
    }
  }
};

export const CustomerServiceBookingService = {
  async bookService(payload) {
    const res = await fetch(`${API_BASE_URL}/services/book`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not book service');
    return json;
  },

  async getMyBookings(mobile) {
    const query = mobile ? `?customerMobile=${encodeURIComponent(mobile)}` : '';
    const res = await fetch(`${API_BASE_URL}/services${query}`);
    const json = await res.json();
    if (!res.ok) throw new Error(json.message || 'Could not load bookings');
    return json;
  }
};
