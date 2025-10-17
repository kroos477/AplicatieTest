import axios from 'axios';

const API_URL = 'http://172.20.10.2:3000/api';

interface UrbanCertificateRequest {
  projectId: string;
  cadastralNumber: string;
  purpose: 'construction' | 'demolition' | 'modification';
  requestorDetails: {
    name: string;
    cnp: string;
    address: string;
    email: string;
    phone: string;
  };
  propertyAddress: string;
  attachments?: File[];
}

interface PermitRequest {
  urbanCertificateNumber: string;
  projectId: string;
  constructionDetails: {
    type: string;
    area: number;
    height: number;
    purpose: string;
  };
  technicalDocumentation: File[];
}

interface DocumentStatus {
  id: string;
  type: string;
  status: 'submitted' | 'in_review' | 'approved' | 'rejected';
  submissionDate: Date;
  estimatedCompletionDate?: Date;
  lastUpdate: Date;
  comments?: string[];
}

interface DocumentRequest {
  documentType: 'urbanCertificate' | 'constructionPermit' | 'cadastralPlan';
  county: string;
  city: string;
  purposeDescription: string;
  contactDetails: {
    email: string;
    phone: string;
  };
  attachments?: File[];
}

interface PermitStatus {
  permitNumber: string;
  status: 'pending' | 'approved' | 'rejected' | 'additional_info_needed';
  submissionDate: string;
  lastUpdate: string;
  estimatedCompletionDate?: string;
  comments?: string[];
}

interface TaxPayment {
  amount: number;
  description: string;
  reference: string;
  paymentMethod: 'card' | 'transfer' | 'ghiseul';
}

export const eGuvService = {
  requestUrbanCertificate: async (data: UrbanCertificateRequest) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key === 'attachments' && data.attachments) {
          data.attachments.forEach(file => {
            formData.append('attachments', file);
          });
        } else if (key === 'requestorDetails' || key === 'constructionDetails') {
          formData.append(key, JSON.stringify(data[key]));
        } else {
          formData.append(key, data[key]);
        }
      });

      const response = await axios.post(`${API_URL}/eguv/urban-certificate`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la solicitarea certificatului de urbanism';
    }
  },

  requestConstructionPermit: async (data: PermitRequest) => {
    try {
      const formData = new FormData();
      Object.keys(data).forEach(key => {
        if (key === 'technicalDocumentation') {
          data.technicalDocumentation.forEach(file => {
            formData.append('technicalDocumentation', file);
          });
        } else if (key === 'constructionDetails') {
          formData.append(key, JSON.stringify(data[key]));
        } else {
          formData.append(key, data[key]);
        }
      });

      const response = await axios.post(`${API_URL}/eguv/construction-permit`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la solicitarea autorizației de construcție';
    }
  },

  checkDocumentStatus: async (documentId: string): Promise<DocumentStatus> => {
    try {
      const response = await axios.get(`${API_URL}/eguv/document-status/${documentId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea statusului documentului';
    }
  },

  getAvailableAppointments: async (serviceType: string, location: string) => {
    try {
      const response = await axios.get(`${API_URL}/eguv/appointments`, {
        params: { serviceType, location }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea programărilor disponibile';
    }
  },

  scheduleAppointment: async (serviceType: string, date: string, location: string) => {
    try {
      const response = await axios.post(`${API_URL}/eguv/appointments`, {
        serviceType,
        date,
        location
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la programare';
    }
  },

  verifyDigitalSignature: async (documentId: string, signature: string) => {
    try {
      const response = await axios.post(`${API_URL}/eguv/verify-signature`, {
        documentId,
        signature
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea semnăturii digitale';
    }
  },

  requestDocument: async (data: DocumentRequest) => {
    try {
      const formData = new FormData();
      
      // Adăugăm datele de bază
      Object.keys(data).forEach(key => {
        if (key !== 'attachments') {
          formData.append(key, 
            typeof data[key] === 'object' 
              ? JSON.stringify(data[key]) 
              : data[key]
          );
        }
      });

      // Adăugăm atașamentele
      if (data.attachments) {
        data.attachments.forEach(file => {
          formData.append('attachments', file);
        });
      }

      const response = await axios.post(`${API_URL}/eguv/documents/request`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la solicitarea documentului';
    }
  },

  checkDocumentStatus: async (requestId: string): Promise<PermitStatus> => {
    try {
      const response = await axios.get(`${API_URL}/eguv/documents/status/${requestId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea statusului';
    }
  },

  payTax: async (taxData: TaxPayment) => {
    try {
      const response = await axios.post(`${API_URL}/eguv/payments`, taxData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la procesarea plății';
    }
  },

  getPaymentHistory: async (startDate: string, endDate: string) => {
    try {
      const response = await axios.get(`${API_URL}/eguv/payments/history`, {
        params: { startDate, endDate }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea istoricului de plăți';
    }
  },

  validateAddress: async (address: string) => {
    try {
      const response = await axios.post(`${API_URL}/eguv/validate-address`, { address });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la validarea adresei';
    }
  },

  scheduleAppointment: async (
    serviceType: string, 
    date: string, 
    location: string,
    details: Record<string, any>
  ) => {
    try {
      const response = await axios.post(`${API_URL}/eguv/appointments`, {
        serviceType,
        date,
        location,
        details
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la programare';
    }
  },

  submitFeedback: async (serviceId: string, rating: number, comment?: string) => {
    try {
      const response = await axios.post(`${API_URL}/eguv/feedback`, {
        serviceId,
        rating,
        comment
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la trimiterea feedback-ului';
    }
  },

  getServiceStatus: async (serviceId: string) => {
    try {
      const response = await axios.get(`${API_URL}/eguv/service-status/${serviceId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea statusului serviciului';
    }
  }
};