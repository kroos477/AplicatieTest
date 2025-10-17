import axios from 'axios';
import { ProjectProgress } from '@/src/types/dashboard';

const API_URL = 'http://172.20.10.2:3000/api';

interface TaskProgress {
  taskId: string;
  completed: number;
  total: number;
  status: 'not_started' | 'in_progress' | 'completed' | 'delayed';
  lastUpdate: Date;
}

interface ProgressPhoto {
  id: string;
  url: string;
  timestamp: Date;
  description?: string;
  location?: {
    latitude: number;
    longitude: number;
  };
}

interface IssueReport {
  id: string;
  type: 'delay' | 'quality' | 'safety' | 'other';
  description: string;
  severity: 'low' | 'medium' | 'high';
  status: 'open' | 'in_progress' | 'resolved';
  photos?: string[];
  assignedTo?: string;
}

export const executionMonitoringService = {
  getProjectsProgress: async () => {
    try {
      const response = await axios.get(`${API_URL}/execution/projects/progress`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea progresului proiectelor';
    }
  },

  updateTaskProgress: async (projectId: string, taskId: string, progress: number) => {
    try {
      const response = await axios.put(`${API_URL}/execution/${projectId}/tasks/${taskId}/progress`, {
        progress
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea progresului';
    }
  },

  uploadProgressPhotos: async (projectId: string, photos: FormData) => {
    try {
      const response = await axios.post(`${API_URL}/execution/${projectId}/photos`, photos, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea fotografiilor';
    }
  },

  getProjectProgress: async (projectId: string) => {
    try {
      const response = await axios.get(`${API_URL}/execution/${projectId}/progress`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea progresului proiectului';
    }
  },

  reportIssue: async (projectId: string, issue: Omit<IssueReport, 'id'>) => {
    try {
      const response = await axios.post(`${API_URL}/execution/${projectId}/issues`, issue);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la raportarea problemei';
    }
  },

  getIssues: async (projectId: string, status?: IssueReport['status']) => {
    try {
      const response = await axios.get(`${API_URL}/execution/${projectId}/issues`, {
        params: { status }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea problemelor';
    }
  },

  updateIssueStatus: async (projectId: string, issueId: string, status: IssueReport['status']) => {
    try {
      const response = await axios.put(`${API_URL}/execution/${projectId}/issues/${issueId}`, {
        status
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea statusului problemei';
    }
  },

  getDailyReport: async (projectId: string, date: string) => {
    try {
      const response = await axios.get(`${API_URL}/execution/${projectId}/daily-report`, {
        params: { date }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea raportului zilnic';
    }
  },

  getWeatherForecast: async (projectId: string) => {
    try {
      const response = await axios.get(`${API_URL}/execution/${projectId}/weather-forecast`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea prognozei meteo';
    }
  }
};