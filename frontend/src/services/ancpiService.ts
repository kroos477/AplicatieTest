import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api';

interface PropertyDetails {
  cadastralNumber: string;
  address: string;
  surface: number;
  owners: string[];
  restrictions?: string[];
  usage: string;
  category: string;
}

interface CadastralRequest {
  cadastralNumber: string;
  county: string;
  uatCode: string;
}

interface CertificateRequest {
  cadastralNumber: string;
  requestType: 'informare' | 'autentificare';
  urgency: boolean;
}

export const ancpiService = {
  getPropertyDetails: async (cadastralNumber: string): Promise<PropertyDetails> => {
    try {
      const response = await axios.get(`${API_URL}/ancpi/property/${cadastralNumber}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea detaliilor proprietății';
    }
  },

  requestCadastralExtract: async (data: CadastralRequest) => {
    try {
      const response = await axios.post(`${API_URL}/ancpi/extract-request`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la solicitarea extrasului cadastral';
    }
  },

  checkRequestStatus: async (requestId: string) => {
    try {
      const response = await axios.get(`${API_URL}/ancpi/request-status/${requestId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea statusului cererii';
    }
  },

  requestLandBookCertificate: async (data: CertificateRequest) => {
    try {
      const response = await axios.post(`${API_URL}/ancpi/certificate-request`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la solicitarea certificatului de carte funciară';
    }
  },

  validateCadastralNumber: async (cadastralNumber: string) => {
    try {
      const response = await axios.post(`${API_URL}/ancpi/validate`, { cadastralNumber });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la validarea numărului cadastral';
    }
  }
};