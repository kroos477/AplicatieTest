import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api';

interface MaterialsConfig {
  projectType: string;
  squareMeters: number;
  quality: 'basic' | 'standard' | 'premium';
  location: string;
  specialRequirements?: string[];
}

interface MaterialItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  alternatives?: Array<{
    id: string;
    name: string;
    price: number;
    advantages: string[];
    disadvantages: string[];
  }>;
}

interface MaterialsList {
  materials: MaterialItem[];
  totalEstimatedCost: number;
  recommendations: string[];
  warnings?: string[];
}

interface PriceHistory {
  materialId: string;
  prices: Array<{
    date: string;
    price: number;
    supplier?: string;
  }>;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export const materialsGenerationService = {
  generateMaterialsList: async (config: MaterialsConfig): Promise<MaterialsList> => {
    try {
      const response = await axios.post(`${API_URL}/materials/generate`, config);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea listei de materiale';
    }
  },

  getPriceHistory: async (materialId: string, months: number = 6): Promise<PriceHistory> => {
    try {
      const response = await axios.get(`${API_URL}/materials/price-history/${materialId}`, {
        params: { months }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea istoricului de prețuri';
    }
  },

  optimizeMaterialsList: async (
    materialsList: MaterialItem[], 
    constraints: {
      maxBudget?: number;
      preferredSuppliers?: string[];
      sustainabilityScore?: number;
    }
  ) => {
    try {
      const response = await axios.post(`${API_URL}/materials/optimize`, {
        materials: materialsList,
        constraints
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la optimizarea listei de materiale';
    }
  },

  findAlternatives: async (materialId: string, criteria?: {
    maxPrice?: number;
    minQuality?: number;
    sustainable?: boolean;
  }) => {
    try {
      const response = await axios.get(`${API_URL}/materials/alternatives/${materialId}`, {
        params: criteria
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la găsirea alternativelor';
    }
  },

  calculateEnvironmentalImpact: async (materialsList: MaterialItem[]) => {
    try {
      const response = await axios.post(`${API_URL}/materials/environmental-impact`, {
        materials: materialsList
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la calcularea impactului asupra mediului';
    }
  },

  generatePurchaseTimeline: async (materialsList: MaterialItem[], projectStart: Date) => {
    try {
      const response = await axios.post(`${API_URL}/materials/purchase-timeline`, {
        materials: materialsList,
        projectStart: projectStart.toISOString()
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea calendarului de achiziții';
    }
  },

  checkAvailability: async (materialsList: MaterialItem[], location: string) => {
    try {
      const response = await axios.post(`${API_URL}/materials/check-availability`, {
        materials: materialsList,
        location
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea disponibilității';
    }
  }
};