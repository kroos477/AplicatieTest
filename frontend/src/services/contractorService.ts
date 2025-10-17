import axios from 'axios';

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://172.20.10.2:3000/api';

import {
  ContractorProfile,
  ProjectPosting,
  ProjectBid,
  ContractorSearchFilters,
  ContractorSearchResult,
  BidComparison,
  ContractTemplate,
  ProjectContract,
  PaymentMilestone,
  PortfolioProject,
} from '@/src/types/contractor';

export interface CreateProjectPostingData {
  title: string;
  description: string;
  type: string;
  location: {
    city: string;
    county: string;
    address?: string;
  };
  surface: number;
  budget: {
    min: number;
    max: number;
  };
  timeline: {
    preferredStartDate: Date;
    mustCompleteBy?: Date;
  };
  requirements: {
    specializations: string[];
    technologies: string[];
    materials: string;
    permits: string;
  };
  preferences: {
    experience: string;
    teamSize: string;
    ecoFriendly: boolean;
    smartHome: boolean;
  };
}

export interface CreateContractorProfileData {
  companyName: string;
  cui: string;
  licenseNumber: string;
  licenseType: string;
  specializations: string[];
  location: {
    city: string;
    county: string;
    regions: string[];
  };
  contact: {
    phone: string;
    email: string;
    website?: string;
  };
  pricing: {
    baseRate: number;
    minProjectValue: number;
    maxProjectValue: number;
  };
}

export const contractorService = {
  // Contractor Profile Management
  getContractorProfile: async (contractorId: string): Promise<ContractorProfile> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/${contractorId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea profilului constructor';
    }
  },

  createContractorProfile: async (data: CreateContractorProfileData): Promise<ContractorProfile> => {
    try {
      const response = await axios.post(`${API_URL}/contractors`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la crearea profilului constructor';
    }
  },

  updateContractorProfile: async (contractorId: string, data: Partial<CreateContractorProfileData>): Promise<ContractorProfile> => {
    try {
      const response = await axios.put(`${API_URL}/contractors/${contractorId}`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea profilului constructor';
    }
  },

  uploadVerificationDocument: async (contractorId: string, documentType: string, file: File): Promise<any> => {
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('type', documentType);

      const response = await axios.post(`${API_URL}/contractors/${contractorId}/verification-documents`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea documentului de verificare';
    }
  },

  // Contractor Search & Discovery
  searchContractors: async (filters: ContractorSearchFilters): Promise<ContractorSearchResult> => {
    try {
      const response = await axios.post(`${API_URL}/contractors/search`, filters);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la căutarea constructorilor';
    }
  },

  getContractorsByLocation: async (city: string, county: string, limit: number = 20): Promise<ContractorProfile[]> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/location`, {
        params: { city, county, limit }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la căutarea constructorilor după locație';
    }
  },

  getContractorsBySpecialization: async (specialization: string, limit: number = 20): Promise<ContractorProfile[]> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/specialization/${specialization}`, {
        params: { limit }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la căutarea constructorilor după specializare';
    }
  },

  getTopRatedContractors: async (limit: number = 10): Promise<ContractorProfile[]> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/top-rated`, {
        params: { limit }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea constructorilor bine cotați';
    }
  },

  // Project Posting Management
  createProjectPosting: async (data: CreateProjectPostingData): Promise<ProjectPosting> => {
    try {
      const response = await axios.post(`${API_URL}/projects/postings`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la crearea postării proiect';
    }
  },

  getProjectPosting: async (postingId: string): Promise<ProjectPosting> => {
    try {
      const response = await axios.get(`${API_URL}/projects/postings/${postingId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea postării proiect';
    }
  },

  updateProjectPosting: async (postingId: string, data: Partial<CreateProjectPostingData>): Promise<ProjectPosting> => {
    try {
      const response = await axios.put(`${API_URL}/projects/postings/${postingId}`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea postării proiect';
    }
  },

  getProjectPostings: async (filters?: {
    location?: string;
    type?: string;
    budgetMax?: number;
    status?: string;
    limit?: number;
  }): Promise<ProjectPosting[]> => {
    try {
      const response = await axios.get(`${API_URL}/projects/postings`, { params: filters });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea postărilor proiect';
    }
  },

  // Bidding System
  placeBid: async (postingId: string, bidData: {
    proposedPrice: number;
    proposedDuration: number;
    paymentSchedule: Omit<PaymentMilestone, 'id' | 'status' | 'amount'>[];
    materials: {
      source: string;
      estimatedCost?: number;
    };
    team: {
      size: number;
      composition: string;
    };
    startDate: Date;
    message: string;
    attachments?: string[];
  }): Promise<ProjectBid> => {
    try {
      const response = await axios.post(`${API_URL}/projects/postings/${postingId}/bids`, bidData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la plasarea ofertei';
    }
  },

  getProjectBids: async (postingId: string): Promise<ProjectBid[]> => {
    try {
      const response = await axios.get(`${API_URL}/projects/postings/${postingId}/bids`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea ofertelor';
    }
  },

  updateBidStatus: async (bidId: string, status: 'accepted' | 'rejected'): Promise<ProjectBid> => {
    try {
      const response = await axios.put(`${API_URL}/bids/${bidId}/status`, { status });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea statusului ofertei';
    }
  },

  withdrawBid: async (bidId: string): Promise<void> => {
    try {
      await axios.delete(`${API_URL}/bids/${bidId}`);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la retragerea ofertei';
    }
  },

  // Bid Comparison & Analysis
  compareBids: async (postingId: string): Promise<BidComparison> => {
    try {
      const response = await axios.get(`${API_URL}/projects/postings/${postingId}/bid-comparison`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la compararea ofertelor';
    }
  },

  getRecommendedContractor: async (postingId: string): Promise<{
    contractor: ContractorProfile;
    reasons: string[];
    confidence: number;
  }> => {
    try {
      const response = await axios.get(`${API_URL}/projects/postings/${postingId}/recommendation`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la obținerea recomandării';
    }
  },

  // Contract Management
  getContractTemplates: async (): Promise<ContractTemplate[]> => {
    try {
      const response = await axios.get(`${API_URL}/contracts/templates`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea template-urilor de contract';
    }
  },

  generateContract: async (data: {
    projectId: string;
    templateId: string;
    clientId: string;
    contractorId: string;
    variables: Record<string, string>;
  }): Promise<ProjectContract> => {
    try {
      const response = await axios.post(`${API_URL}/contracts/generate`, data);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la generarea contractului';
    }
  },

  signContract: async (contractId: string, signatureData: {
    signature: string; // Base64 signature
    ipAddress: string;
    userAgent: string;
  }): Promise<ProjectContract> => {
    try {
      const response = await axios.post(`${API_URL}/contracts/${contractId}/sign`, signatureData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la semnarea contractului';
    }
  },

  getContract: async (contractId: string): Promise<ProjectContract> => {
    try {
      const response = await axios.get(`${API_URL}/contracts/${contractId}`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea contractului';
    }
  },

  // Reviews & Ratings
  submitReview: async (contractorId: string, reviewData: {
    projectId: string;
    rating: {
      overall: number;
      quality: number;
      punctuality: number;
      communication: number;
    };
    comment: string;
    isPublic: boolean;
  }): Promise<void> => {
    try {
      await axios.post(`${API_URL}/contractors/${contractorId}/reviews`, reviewData);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la trimiterea recenziei';
    }
  },

  getContractorReviews: async (contractorId: string, page: number = 1, limit: number = 10): Promise<{
    reviews: any[];
    totalCount: number;
    averageRating: number;
  }> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/${contractorId}/reviews`, {
        params: { page, limit }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea recenziilor';
    }
  },

  // Availability Management
  updateAvailability: async (contractorId: string, availability: {
    status: 'available' | 'busy' | 'unavailable';
    nextAvailableDate?: Date;
    maxConcurrentProjects?: number;
  }): Promise<void> => {
    try {
      await axios.put(`${API_URL}/contractors/${contractorId}/availability`, availability);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la actualizarea disponibilității';
    }
  },

  // Portfolio Management
  addPortfolioProject: async (contractorId: string, projectData: {
    name: string;
    description: string;
    type: string;
    location: string;
    surface: number;
    budget: number;
    duration: number;
    startDate: Date;
    endDate: Date;
    photos: string[];
    technologies: string[];
    challenges: string[];
    solutions: string[];
  }): Promise<PortfolioProject> => {
    try {
      const response = await axios.post(`${API_URL}/contractors/${contractorId}/portfolio`, projectData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la adăugarea proiectului în portofoliu';
    }
  },

  // Real-time Notifications
  subscribeToContractorUpdates: async (contractorId: string): Promise<void> => {
    try {
      await axios.post(`${API_URL}/contractors/${contractorId}/subscribe`);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la abonarea la actualizări';
    }
  },

  // Statistics & Analytics
  getContractorStats: async (contractorId: string): Promise<{
    totalProjects: number;
    completedProjects: number;
    totalEarnings: number;
    averageRating: number;
    responseTime: number; // hours
    winRate: number; // percentage
  }> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/${contractorId}/stats`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la încărcarea statisticilor';
    }
  },

  // Verification Process
  requestVerification: async (contractorId: string, documents: File[]): Promise<void> => {
    try {
      const formData = new FormData();
      documents.forEach((doc, index) => {
        formData.append(`document${index}`, doc);
      });

      await axios.post(`${API_URL}/contractors/${contractorId}/request-verification`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la solicitarea verificării';
    }
  },

  getVerificationStatus: async (contractorId: string): Promise<{
    status: 'pending' | 'in_review' | 'approved' | 'rejected';
    documents: any[];
    notes?: string;
    estimatedCompletion?: Date;
  }> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/${contractorId}/verification-status`);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la verificarea statusului';
    }
  },

  // Location-based Services
  getNearbyContractors: async (latitude: number, longitude: number, radius: number = 50): Promise<ContractorProfile[]> => {
    try {
      const response = await axios.get(`${API_URL}/contractors/nearby`, {
        params: { lat: latitude, lng: longitude, radius }
      });
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la căutarea constructorilor din apropiere';
    }
  },

  // Emergency Services
  reportEmergency: async (projectId: string, emergencyData: {
    type: 'safety' | 'structural' | 'weather' | 'other';
    description: string;
    location: string;
    urgency: 'low' | 'medium' | 'high' | 'critical';
    photos?: string[];
    contactPhone: string;
  }): Promise<void> => {
    try {
      await axios.post(`${API_URL}/projects/${projectId}/emergency`, emergencyData);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la raportarea urgenței';
    }
  },

  // Quality Assurance
  scheduleInspection: async (projectId: string, inspectionData: {
    type: 'foundation' | 'structure' | 'finishing' | 'final';
    preferredDate: Date;
    inspectorType: 'isc' | 'independent' | 'insurance';
    specialRequirements?: string;
  }): Promise<any> => {
    try {
      const response = await axios.post(`${API_URL}/projects/${projectId}/inspections`, inspectionData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la programarea inspecției';
    }
  },

  // Payment Management
  createPaymentMilestone: async (contractId: string, milestoneData: {
    name: string;
    description: string;
    percentage: number;
    dueDate: Date;
  }): Promise<PaymentMilestone> => {
    try {
      const response = await axios.post(`${API_URL}/contracts/${contractId}/milestones`, milestoneData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la crearea milestone-ului de plată';
    }
  },

  completePaymentMilestone: async (milestoneId: string, completionData: {
    proofOfWork?: string[];
    qualityCheck?: boolean;
    notes?: string;
  }): Promise<PaymentMilestone> => {
    try {
      const response = await axios.put(`${API_URL}/milestones/${milestoneId}/complete`, completionData);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la completarea milestone-ului';
    }
  },

  // Dispute Resolution
  reportIssue: async (contractId: string, issueData: {
    type: 'quality' | 'timeline' | 'payment' | 'communication' | 'other';
    severity: 'low' | 'medium' | 'high';
    description: string;
    evidence?: string[];
    preferredResolution: string;
  }): Promise<void> => {
    try {
      await axios.post(`${API_URL}/contracts/${contractId}/issues`, issueData);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la raportarea problemei';
    }
  },

  // Communication
  sendMessage: async (projectId: string, messageData: {
    recipientId: string;
    message: string;
    type: 'text' | 'image' | 'document';
    attachments?: string[];
  }): Promise<void> => {
    try {
      await axios.post(`${API_URL}/projects/${projectId}/messages`, messageData);
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la trimiterea mesajului';
    }
  },

  // Matching Algorithm
  getMatchingContractors: async (projectRequirements: {
    type: string;
    location: string;
    budget: number;
    timeline: string;
    specializations: string[];
  }): Promise<{
    matches: ContractorProfile[];
    score: number;
    reasons: string[];
  }[]> => {
    try {
      const response = await axios.post(`${API_URL}/contractors/match`, projectRequirements);
      return response.data;
    } catch (error: any) {
      throw error.response?.data?.error || 'Eroare la găsirea constructorilor potriviți';
    }
  }
};
