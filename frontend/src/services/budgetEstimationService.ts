import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api';

interface EstimationData {
  squareMeters: number;
  constructionType: string;
  location: string;
  quality: 'basic' | 'medium' | 'premium';
  includeLabor: boolean;
}

interface MaterialEstimate {
  name: string;
  quantity: number;
  unit: string;
  pricePerUnit: number;
  totalPrice: number;
}

interface BudgetEstimate {
  totalCost: number;
  materialsCost: number;
  laborCost: number;
  materials: MaterialEstimate[];
  estimatedDuration: number;
  contingency: number;
}

export const budgetEstimationService = {
  getEstimate: async (data: EstimationData): Promise<BudgetEstimate> => {
    try {
      const response = await axios.post(`${API_URL}/estimation/budget`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la estimarea bugetului';
    }
  },

  getHistoricalPrices: async (materialId: string, months: number = 12) => {
    try {
      const response = await axios.get(`${API_URL}/estimation/historical-prices/${materialId}`, {
        params: { months }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea prețurilor istorice';
    }
  },

  generateDetailedEstimate: async (projectId: string): Promise<BudgetEstimate> => {
    try {
      const response = await axios.get(`${API_URL}/estimation/detailed/${projectId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea estimării detaliate';
    }
  },

  comparePrices: async (materialsList: string[]) => {
    try {
      const response = await axios.post(`${API_URL}/estimation/compare-prices`, { materials: materialsList });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la compararea prețurilor';
    }
  }
};