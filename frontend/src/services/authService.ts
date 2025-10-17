import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api'; // SCHIMBĂ CU IP-UL TĂU

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  userType?: 'individual' | 'company';
  companyName?: string;
  cui?: string;
}

interface LoginData {
  email: string;
  password: string;
}

export const authService = {
  register: async (data: RegisterData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la înregistrare';
    }
  },
  
  login: async (data: LoginData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la autentificare';
    }
  },
  
  getCurrentUser: async (token: string) => {
    try {
      const response = await axios.get(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea datelor';
    }
  },
  
  updateOnboarding: async (token: string, step: number, completed: boolean) => {
    try {
      const response = await axios.put(
        `${API_URL}/auth/onboarding`,
        { step, completed },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizare';
    }
  },
};