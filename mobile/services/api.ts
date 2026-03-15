import { Platform } from 'react-native';

// Use 10.0.2.2 for Android emulator, localhost for iOS simulator
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:3001';
  }
  return 'http://localhost:3001';
};

const BASE_URL = getBaseUrl();

class ApiService {
  private token: string | null = null;

  setToken(token: string | null) {
    this.token = token;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${BASE_URL}${endpoint}`;
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong');
      }

      return data;
    } catch (error: any) {
      if (error.message === 'Network request failed') {
        throw new Error('Cannot connect to server. Please check your connection.');
      }
      throw error;
    }
  }

  // Auth
  async register(name: string, email: string, password: string, phone: string, role: string) {
    return this.request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone, role }),
    });
  }

  async login(email: string, password: string) {
    return this.request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async getProfile() {
    return this.request('/api/auth/profile');
  }

  async registerPushToken(token: string) {
    return this.request('/api/auth/push-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  }

  // Appointments
  async getDentists() {
    return this.request('/api/appointments/dentists');
  }

  async bookAppointment(data: {
    dentist_id?: number;
    service: string;
    date: string;
    time: string;
    notes?: string;
  }) {
    return this.request('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getMyAppointments() {
    return this.request('/api/appointments/my');
  }

  async getAllAppointments(filters?: { status?: string; date?: string }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.date) params.append('date', filters.date);
    const query = params.toString() ? `?${params.toString()}` : '';
    return this.request(`/api/appointments/all${query}`);
  }

  async updateAppointmentStatus(id: number, status: string) {
    return this.request(`/api/appointments/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  async cancelAppointment(id: number) {
    return this.request(`/api/appointments/${id}/cancel`, {
      method: 'PATCH',
    });
  }

  // Payments
  async makePayment(appointmentId: number, amount: number, paymentMethod?: string) {
    return this.request('/api/payments', {
      method: 'POST',
      body: JSON.stringify({
        appointment_id: appointmentId,
        amount,
        payment_method: paymentMethod || 'card',
      }),
    });
  }

  async getPaymentHistory() {
    return this.request('/api/payments/history');
  }
}

export const api = new ApiService();
export default api;
