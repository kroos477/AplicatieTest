import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api';

interface PriceAlert {
  materialId: string;
  targetPrice: number;
  condition: 'below' | 'above';
  email: string;
  active: boolean;
}

interface SupplierInfo {
  id: string;
  name: string;
  location: string;
  rating: number;
  deliveryTime: number;
  minimumOrder?: number;
}

interface PriceComparison {
  materialId: string;
  materialName: string;
  suppliers: Array<{
    supplier: SupplierInfo;
    price: number;
    availability: boolean;
    lastUpdated: Date;
  }>;
}

export const materialsScraperService = {
  searchMaterialPrices: async (query: string, location?: string) => {
    try {
      const response = await axios.get(`${API_URL}/materials-scraper/search`, {
        params: { query, location }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la căutarea prețurilor materialelor';
    }
  },

  comparePrices: async (materialIds: string[]): Promise<PriceComparison[]> => {
    try {
      const response = await axios.post(`${API_URL}/materials-scraper/compare-prices`, {
        materialIds
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la compararea prețurilor';
    }
  },

  createPriceAlert: async (alert: Omit<PriceAlert, 'active'>): Promise<PriceAlert> => {
    try {
      const response = await axios.post(`${API_URL}/materials-scraper/alerts`, alert);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la crearea alertei de preț';
    }
  },

  getUserAlerts: async (email: string): Promise<PriceAlert[]> => {
    try {
      const response = await axios.get(`${API_URL}/materials-scraper/alerts`, {
        params: { email }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea alertelor';
    }
  },

  updateAlert: async (alertId: string, updates: Partial<PriceAlert>): Promise<PriceAlert> => {
    try {
      const response = await axios.put(`${API_URL}/materials-scraper/alerts/${alertId}`, updates);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea alertei';
    }
  },

  deleteAlert: async (alertId: string) => {
    try {
      await axios.delete(`${API_URL}/materials-scraper/alerts/${alertId}`);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la ștergerea alertei';
    }
  },

  getSupplierInfo: async (supplierId: string): Promise<SupplierInfo> => {
    try {
      const response = await axios.get(`${API_URL}/materials-scraper/suppliers/${supplierId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea informațiilor despre furnizor';
    }
  },

  trackPriceHistory: async (materialId: string, startDate: Date, endDate: Date) => {
    try {
      const response = await axios.get(`${API_URL}/materials-scraper/price-history/${materialId}`, {
        params: {
          startDate: startDate.toISOString(),
          endDate: endDate.toISOString()
        }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea istoricului de prețuri';
    }
  },

  getPricePredictions: async (materialId: string, days: number = 30) => {
    try {
      const response = await axios.get(`${API_URL}/materials-scraper/price-predictions/${materialId}`, {
        params: { days }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea predicțiilor de preț';
    }
  }
};