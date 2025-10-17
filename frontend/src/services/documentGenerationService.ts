import axios from 'axios';
import { DocumentStatus } from '@/src/types/dashboard';

const API_URL = 'http://172.20.10.2:3000/api';

interface DocumentTemplate {
  id: string;
  name: string;
  category: 'contract' | 'permit' | 'authorization' | 'technical';
  variables: string[];
}

interface DocumentGenerationRequest {
  templateId: string;
  data: Record<string, any>;
  format: 'pdf' | 'docx';
  language?: 'ro' | 'en';
}

interface SignatureRequest {
  documentId: string;
  signerEmail: string;
  signatureType: 'qualified' | 'advanced' | 'simple';
  deadline?: Date;
}

export const documentGenerationService = {
  getTemplates: async (category?: string): Promise<any> => {
    try {
      const response = await axios.get(`${API_URL}/documents/templates`, {
        params: { category }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea șabloanelor';
    }
  },

  getAllDocuments: async (): Promise<DocumentStatus[]> => {
    try {
      const response = await axios.get(`${API_URL}/documents`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea documentelor';
    }
  },

  generateDocument: async (data: DocumentGenerationRequest) => {
    try {
      const response = await axios.post(`${API_URL}/documents/generate`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea documentului';
    }
  },

  requestSignature: async (data: SignatureRequest) => {
    try {
      const response = await axios.post(`${API_URL}/documents/request-signature`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la solicitarea semnăturii';
    }
  },

  verifyDocument: async (documentId: string) => {
    try {
      const response = await axios.get(`${API_URL}/documents/verify/${documentId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea documentului';
    }
  },

  generateConstructionPermit: async (projectId: string) => {
    try {
      const response = await axios.post(`${API_URL}/documents/construction-permit/${projectId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea autorizației de construcție';
    }
  },

  generateTechnicalDocumentation: async (projectId: string) => {
    try {
      const response = await axios.post(`${API_URL}/documents/technical-docs/${projectId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea documentației tehnice';
    }
  }
};