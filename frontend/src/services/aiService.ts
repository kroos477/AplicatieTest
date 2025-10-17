import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api';

interface AIAnalysisRequest {
  images?: File[];
  text?: string;
  analysisType: 'materials' | 'defects' | 'safety' | 'progress' | 'quality';
  context?: Record<string, any>;
}

interface DefectAnalysis {
  defectType: string;
  severity: 'low' | 'medium' | 'high';
  location: string;
  confidence: number;
  recommendations: string[];
}

interface MaterialsAnalysis {
  materials: Array<{
    name: string;
    quantity: number;
    unit: string;
    estimatedCost: number;
    alternatives?: string[];
  }>;
  totalCost: number;
  recommendations: string[];
}

export const aiService = {
  analyzeConstructionPhotos: async (photos: File[], analysisType: string) => {
    try {
      const formData = new FormData();
      photos.forEach(photo => {
        formData.append('photos', photo);
      });
      formData.append('analysisType', analysisType);

      const response = await axios.post(`${API_URL}/ai/analyze-photos`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la analiza fotografiilor';
    }
  },

  analyzeDefects: async (data: AIAnalysisRequest): Promise<DefectAnalysis[]> => {
    try {
      const formData = new FormData();
      if (data.images) {
        data.images.forEach(image => {
          formData.append('images', image);
        });
      }
      Object.keys(data).forEach(key => {
        if (key !== 'images') {
          const value = (data as any)[key];
          formData.append(key,
            typeof value === 'object'
              ? JSON.stringify(value)
              : value
          );
        }
      });

      const response = await axios.post(`${API_URL}/ai/analyze-defects`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la analiza defectelor';
    }
  },

  analyzeMaterialsNeeded: async (data: AIAnalysisRequest): Promise<MaterialsAnalysis> => {
    try {
      const formData = new FormData();
      if (data.images) {
        data.images.forEach(image => {
          formData.append('images', image);
        });
      }
      Object.keys(data).forEach(key => {
        if (key !== 'images') {
          const value = (data as any)[key];
          formData.append(key,
            typeof value === 'object'
              ? JSON.stringify(value)
              : value
          );
        }
      });

      const response = await axios.post(`${API_URL}/ai/analyze-materials`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la analiza materialelor necesare';
    }
  },

  generateConstructionPlan: async (requirements: string, constraints: Record<string, any>) => {
    try {
      const response = await axios.post(`${API_URL}/ai/generate-plan`, {
        requirements,
        constraints
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea planului de construcție';
    }
  },

  optimizeResourceAllocation: async (projectId: string, resources: Record<string, any>) => {
    try {
      const response = await axios.post(`${API_URL}/ai/optimize-resources`, {
        projectId,
        resources
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la optimizarea resurselor';
    }
  },

  predictDelays: async (projectId: string) => {
    try {
      const response = await axios.get(`${API_URL}/ai/predict-delays/${projectId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la predicția întârzierilor';
    }
  },

  generateSafetyReport: async (data: AIAnalysisRequest) => {
    try {
      const formData = new FormData();
      if (data.images) {
        data.images.forEach(image => {
          formData.append('images', image);
        });
      }
      Object.keys(data).forEach(key => {
        if (key !== 'images') {
          const value = (data as any)[key];
          formData.append(key,
            typeof value === 'object'
              ? JSON.stringify(value)
              : value
          );
        }
      });

      const response = await axios.post(`${API_URL}/ai/safety-report`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea raportului de siguranță';
    }
  },

  analyzeProjectFeasibility: async (projectData: {
    description: string;
    type: string;
    budget: number;
    location: string;
    surface: number;
  }) => {
    try {
      const response = await axios.post(`${API_URL}/ai/analyze-feasibility`, projectData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la analiza fezabilității proiectului';
    }
  }
};
