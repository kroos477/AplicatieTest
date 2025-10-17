import axios from 'axios';
import { useAuthStore } from '../store/authStore';

const API_URL = 'http://172.20.10.2:3000/api';

export const companiesService = {
  getCompanies: async (filters?: any) => {
    try {
      console.log('📡 Calling Companies API:', `${API_URL}/companies`);
      
      const response = await axios.get(`${API_URL}/companies`, {
        params: filters,
        timeout: 10000,
      });
      
      console.log('✅ Companies Response:', response.data);
      
      // Backend poate returna { success, companies, count } sau { data }
      return {
        data: response.data.companies || response.data.data || response.data || [],
        pagination: { 
          total: response.data.count || response.data.total || 0 
        }
      };
    } catch (error: any) {
      console.error('❌ Eroare obținere companii:', error.message);
      
      // Returnează date mock dacă API-ul nu e disponibil
      if (error.response?.status === 404) {
        console.log('⚠️ Endpoint /companies nu există, returnez date mock');
        return {
          data: generateMockCompanies(),
          pagination: { total: 10 }
        };
      }
      
      return { 
        data: [], 
        pagination: { total: 0 },
        error: error.message 
      };
    }
  },

  getCompany: async (id: string) => {
    try {
      const response = await axios.get(`${API_URL}/companies/${id}`, {
        timeout: 10000,
      });
      
      return response.data;
    } catch (error: any) {
      console.error('❌ Eroare obținere companie:', error.message);
      
      if (error.response?.status === 404) {
        return { data: generateMockCompany(id) };
      }
      
      throw error;
    }
  },

 getProjectBids: async (projectId: string) => {
  try {
    const config = await getAuthHeader();
    const response = await axios.get(
      `${API_URL}/projects/${projectId}/bids`,
      config
    );
    return response.data;
  } catch (error: any) {
    // ⬅️ ADAUGĂ ACEST HANDLING:
    if (error.response?.status === 404) {
      console.log('⚠️ Bids endpoint not available yet');
      return {
        success: true,
        bids: [],
        data: [],
        count: 0,
        message: 'Marketplace în dezvoltare'
      };
    }
    
    console.error('❌ Eroare obținere oferte:', error.message);
    throw error.response?.data?.error || 'Eroare la obținerea ofertelor';
  }
},

  getCompanyTypes: async () => {
    try {
      console.log('📂 Getting company types (MOCK)');
      
      return {
        data: [
          { id: 'constructor', name: 'Constructor General', icon: '🏗️' },
          { id: 'architect', name: 'Arhitect', icon: '📐' },
          { id: 'plumbing', name: 'Instalații Sanitare', icon: '🚰' },
          { id: 'electrical', name: 'Instalații Electrice', icon: '⚡' },
          { id: 'finishing', name: 'Finisaje', icon: '🎨' },
          { id: 'roofing', name: 'Acoperișuri', icon: '🏠' },
        ],
      };
    } catch (error: any) {
      console.error('❌ Eroare obținere tipuri companii:', error.message);
      return { data: [] };
    }
  },

  updateBidStatus: async (bidId: string, status: string) => {
    const token = useAuthStore.getState().token;
    
    if (!token) {
      throw new Error('Nu ești autentificat');
    }

    const response = await axios.put(
      `${API_URL}/bids/${bidId}/status`,
      { status },
      {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      }
    );
    
    return response.data;
  },
};

// Mock data pentru development
function generateMockCompanies() {
  const cities = ['București', 'Cluj-Napoca', 'Brașov', 'Timișoara', 'Iași'];
  const specialties = [
    'Construcții rezidențiale',
    'Renovări',
    'Instalații sanitare',
    'Instalații electrice',
    'Finisaje interioare',
    'Construcții comerciale',
  ];

  return Array.from({ length: 10 }, (_, i) => ({
    _id: `mock-company-${i + 1}`,
    name: `Firma Construcții ${i + 1} SRL`,
    verified: i % 3 === 0,
    rating: {
      average: 4 + Math.random(),
      count: Math.floor(Math.random() * 50) + 10,
    },
    location: {
      city: cities[i % cities.length],
      county: 'România',
      radius: 50,
    },
    profile: {
      description: `Companie cu experiență în construcții și renovări, oferim servicii complete de calitate.`,
      specialties: [
        specialties[i % specialties.length],
        specialties[(i + 1) % specialties.length],
      ],
      yearsExperience: 5 + Math.floor(Math.random() * 15),
    },
    stats: {
      projectsCompleted: Math.floor(Math.random() * 100) + 20,
      responseTime: Math.floor(Math.random() * 24) + 1,
      onTimeRate: 85 + Math.floor(Math.random() * 15),
    },
    pricing: {
      hourlyRate: 50 + Math.floor(Math.random() * 100),
      minProject: 5000 + Math.floor(Math.random() * 10000),
    },
    contact: {
      phone: `07${Math.floor(Math.random() * 100000000)}`,
      email: `contact@firma${i + 1}.ro`,
      website: `www.firma${i + 1}.ro`,
    },
  }));
}

function generateMockCompany(id: string) {
  const company = generateMockCompanies()[0];
  company._id = id;
  return company;
}