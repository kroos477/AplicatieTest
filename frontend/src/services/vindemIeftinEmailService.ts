import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api';

interface EmailSubscription {
  email: string;
  categories: string[];
  priceRange?: {
    min?: number;
    max?: number;
  };
  frequency: 'daily' | 'weekly' | 'instant';
  location?: string;
}

interface EmailPreferences {
  promotions: boolean;
  priceAlerts: boolean;
  newsletter: boolean;
  dealsSummary: boolean;
  marketingCommunications: boolean;
}

export const vindemIeftinEmailService = {
  subscribe: async (subscription: EmailSubscription) => {
    try {
      const response = await axios.post(`${API_URL}/email/subscribe`, subscription);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la abonare';
    }
  },

  unsubscribe: async (email: string, categories?: string[]) => {
    try {
      const response = await axios.post(`${API_URL}/email/unsubscribe`, {
        email,
        categories
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la dezabonare';
    }
  },

  updatePreferences: async (email: string, preferences: Partial<EmailPreferences>) => {
    try {
      const response = await axios.put(`${API_URL}/email/preferences`, {
        email,
        preferences
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea preferințelor';
    }
  },

  getPreferences: async (email: string): Promise<EmailPreferences> => {
    try {
      const response = await axios.get(`${API_URL}/email/preferences/${email}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea preferințelor';
    }
  },

  sendPriceAlert: async (email: string, productId: string, currentPrice: number) => {
    try {
      const response = await axios.post(`${API_URL}/email/price-alert`, {
        email,
        productId,
        currentPrice
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la trimiterea alertei de preț';
    }
  },

  sendDealsSummary: async (email: string, date?: string) => {
    try {
      const response = await axios.post(`${API_URL}/email/deals-summary`, {
        email,
        date
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la trimiterea sumarului ofertelor';
    }
  },

  verifyEmailAddress: async (email: string, verificationCode: string) => {
    try {
      const response = await axios.post(`${API_URL}/email/verify`, {
        email,
        verificationCode
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea adresei de email';
    }
  },

  resendVerificationEmail: async (email: string) => {
    try {
      const response = await axios.post(`${API_URL}/email/resend-verification`, {
        email
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la retrimiterea emailului de verificare';
    }
  }
};