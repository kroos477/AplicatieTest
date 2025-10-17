import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://172.20.10.2:3000/api'; // SCHIMBĂ IP

export const materialsService = {
  searchMaterial: async (query: string) => {
    const response = await axios.get(`${API_URL}/materials/search`, {
      params: { query },
    });
    return response.data;
  },

  getCommonMaterials: async () => {
    const response = await axios.get(`${API_URL}/materials/common`);
    return response.data;
  },

  getCategories: async () => {
    const response = await axios.get(`${API_URL}/materials/categories`);
    return response.data;
  },

  calculateForHouse: async (area: number, floors: number, type: string) => {
    const response = await axios.post(`${API_URL}/materials/calculate`, {
      area,
      floors,
      type,
    });
    return response.data;
  },

  getBulkPrices: async (materials: string[]) => {
    const response = await axios.post(`${API_URL}/materials/bulk-prices`, {
      materials,
    });
    return response.data;
  },

  // Monitorizare prețuri
  watchPrices: async (materials: string[]) => {
    try {
      const response = await axios.post(`${API_URL}/materials/watch`, { 
        materials
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la activare monitorizare:', error);
      throw error.response?.data?.error || 'Eroare la activarea monitorizării';
    }
  },

  // Obține discrepanțe de preț
  getPriceDiscrepancies: async () => {
    try {
      const response = await axios.get(`${API_URL}/materials/discrepancies`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la obținere discrepanțe:', error);
      throw error.response?.data?.error || 'Eroare la obținerea discrepanțelor';
    }
  },

  // Obține istoric prețuri pentru un material
  getPriceHistory: async (materialId: string) => {
    try {
      const response = await axios.get(`${API_URL}/materials/${materialId}/history`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la obținere istoric:', error);
      throw error.response?.data?.error || 'Eroare la obținerea istoricului';
    }
  },

  // Obține comparație prețuri între furnizori
  comparePrices: async (materialId: string) => {
    try {
      const response = await axios.get(`${API_URL}/materials/${materialId}/compare`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la comparare prețuri:', error);
      throw error.response?.data?.error || 'Eroare la compararea prețurilor';
    }
  },

  // Setează alerte de preț pentru un material
  setPriceAlert: async (materialId: string, threshold: number) => {
    try {
      const response = await axios.post(`${API_URL}/materials/${materialId}/alerts`, {
        threshold
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la setare alertă:', error);
      throw error.response?.data?.error || 'Eroare la setarea alertei';
    }
  },

  // Obține toate alertele active
  getPriceAlerts: async () => {
    try {
      const response = await axios.get(`${API_URL}/materials/alerts`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la obținere alerte:', error);
      throw error.response?.data?.error || 'Eroare la obținerea alertelor';
    }
  },

  // Șterge o alertă de preț
  deletePriceAlert: async (alertId: string) => {
    try {
      const response = await axios.delete(`${API_URL}/materials/alerts/${alertId}`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la ștergere alertă:', error);
      throw error.response?.data?.error || 'Eroare la ștergerea alertei';
    }
  },

  // Obține prețurile curente pentru o listă de materiale de la toți furnizorii
  getCurrentPrices: async (materials: string[]) => {
    try {
      const response = await axios.post(`${API_URL}/materials/current-prices`, {
        materials
      });
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la obținere prețuri:', error);
      throw error.response?.data?.error || 'Eroare la obținerea prețurilor';
    }
  },

  // Obține furnizori disponibili pentru un material
  getMaterialSuppliers: async (materialId: string) => {
    try {
      const response = await axios.get(`${API_URL}/materials/${materialId}/suppliers`);
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare la obținere furnizori:', error);
      throw error.response?.data?.error || 'Eroare la obținerea furnizorilor';
    }
  }
};