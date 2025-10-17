export interface ContractorProfile {
  id: string;
  userId: string;
  companyName: string;
  cui: string; // Romanian company registration number
  registrationNumber: string;
  licenseNumber: string; // ISC license
  licenseType: 'I' | 'II' | 'III' | 'IV' | 'V';
  licenseExpiry: Date;
  insurance: {
    hasInsurance: boolean;
    policyNumber?: string;
    expiryDate?: Date;
    coverage: number;
  };
  specializations: ConstructionSpecialization[];
  experience: {
    years: number;
    completedProjects: number;
    ongoingProjects: number;
  };
  team: {
    size: number;
    architects: number;
    engineers: number;
    workers: number;
  };
  location: {
    city: string;
    county: string;
    regions: string[]; // Service areas
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  contact: {
    phone: string;
    email: string;
    website?: string;
    whatsapp?: string;
  };
  portfolio: PortfolioProject[];
  certifications: Certification[];
  ratings: {
    overall: number;
    quality: number;
    punctuality: number;
    communication: number;
    totalReviews: number;
  };
  verification: {
    isVerified: boolean;
    verifiedBy: 'isc' | 'anpc' | 'manual';
    verifiedAt: Date;
    documents: VerificationDocument[];
  };
  availability: {
    status: 'available' | 'busy' | 'unavailable';
    nextAvailableDate?: Date;
    maxConcurrentProjects: number;
  };
  pricing: {
    baseRate: number; // per square meter
    minProjectValue: number;
    maxProjectValue: number;
    paymentTerms: string[];
  };
  preferences: {
    projectTypes: ProjectType[];
    maxDistance: number; // km
    minBudget: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface ConstructionSpecialization {
  id: string;
  name: string;
  category: 'residential' | 'commercial' | 'industrial' | 'infrastructure';
  subcategories: string[];
  experience: number; // years
  certifications: string[];
}

export interface PortfolioProject {
  id: string;
  name: string;
  description: string;
  type: ProjectType;
  location: string;
  surface: number;
  budget: number;
  duration: number; // weeks
  startDate: Date;
  endDate: Date;
  status: 'completed' | 'ongoing' | 'cancelled';
  photos: string[];
  technologies: string[];
  challenges: string[];
  solutions: string[];
  clientRating?: number;
  clientReview?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: Date;
  expiryDate?: Date;
  certificateNumber: string;
  documentUrl?: string;
  verificationStatus: 'pending' | 'verified' | 'expired';
}

export interface VerificationDocument {
  id: string;
  type: 'isc_license' | 'insurance' | 'cui' | 'portfolio' | 'other';
  name: string;
  url: string;
  uploadedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
  notes?: string;
}

export type ProjectType =
  | 'casa_individuala'
  | 'apartament'
  | 'bloc'
  | 'birouri'
  | 'comercial'
  | 'industrial'
  | 'infrastructura'
  | 'renovare'
  | 'extensie'
  | 'amenajare'
  | 'reparatii';

export interface ProjectPosting {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  description: string;
  type: ProjectType;
  location: {
    city: string;
    county: string;
    address?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  surface: number;
  budget: {
    min: number;
    max: number;
    currency: string;
  };
  timeline: {
    preferredStartDate: Date;
    mustCompleteBy?: Date;
    flexibility: 'strict' | 'moderate' | 'flexible';
  };
  requirements: {
    specializations: string[];
    technologies: string[];
    materials: 'client_provides' | 'contractor_provides' | 'mixed';
    permits: 'client_has' | 'contractor_handles' | 'joint';
  };
  attachments: {
    photos: string[];
    documents: string[];
    drawings?: string[];
  };
  preferences: {
    experience: 'any' | 'experienced' | 'expert';
    teamSize: 'small' | 'medium' | 'large' | 'any';
    ecoFriendly: boolean;
    smartHome: boolean;
  };
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  visibility: 'public' | 'verified_only' | 'invited';
  bids: ProjectBid[];
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

export interface ProjectBid {
  id: string;
  contractorId: string;
  contractorName: string;
  contractorProfile: Pick<ContractorProfile, 'companyName' | 'licenseType' | 'experience' | 'ratings' | 'location'>;
  proposedPrice: number;
  proposedDuration: number; // weeks
  paymentSchedule: PaymentMilestone[];
  materials: {
    source: 'contractor_provides' | 'client_provides' | 'joint';
    estimatedCost?: number;
  };
  team: {
    size: number;
    composition: string;
  };
  startDate: Date;
  message: string;
  attachments?: string[];
  status: 'pending' | 'accepted' | 'rejected' | 'withdrawn';
  submittedAt: Date;
  validUntil: Date;
}

export interface PaymentMilestone {
  id: string;
  name: string;
  description: string;
  percentage: number;
  dueDate: Date;
  status: 'pending' | 'completed' | 'overdue';
  amount: number;
}

export interface ContractorSearchFilters {
  location?: {
    city?: string;
    county?: string;
    maxDistance?: number;
  };
  specializations?: string[];
  licenseType?: string[];
  experience?: {
    min: number;
    max: number;
  };
  ratings?: {
    min: number;
    onlyVerified: boolean;
  };
  availability?: {
    status: string[];
    maxProjects: number;
  };
  pricing?: {
    minBudget: number;
    maxBudget: number;
    maxRate: number;
  };
  projectType?: ProjectType[];
  sortBy: 'rating' | 'experience' | 'price' | 'distance' | 'availability';
  sortOrder: 'asc' | 'desc';
}

export interface ContractorSearchResult {
  contractors: ContractorProfile[];
  totalCount: number;
  filters: ContractorSearchFilters;
  suggestions: string[];
}

export interface BidComparison {
  projectId: string;
  bids: ProjectBid[];
  analysis: {
    averagePrice: number;
    lowestPrice: number;
    highestPrice: number;
    recommendedBid?: string; // bid ID
    reasons: string[];
  };
  criteria: {
    price: { weight: number; score: number };
    experience: { weight: number; score: number };
    timeline: { weight: number; score: number };
    quality: { weight: number; score: number };
    location: { weight: number; score: number };
  };
}

export interface ContractTemplate {
  id: string;
  name: string;
  type: 'standard' | 'detailed' | 'simple';
  sections: ContractSection[];
  variables: ContractVariable[];
  legalCompliance: {
    law101995: boolean; // Construction quality law
    fiscal: boolean;
    insurance: boolean;
  };
}

export interface ContractSection {
  id: string;
  title: string;
  content: string;
  order: number;
  required: boolean;
  variables: string[]; // Variable IDs to replace
}

export interface ContractVariable {
  id: string;
  name: string;
  type: 'text' | 'number' | 'date' | 'currency' | 'percentage';
  required: boolean;
  defaultValue?: string;
  options?: string[]; // For dropdowns
}

export interface ProjectContract {
  id: string;
  projectId: string;
  clientId: string;
  contractorId: string;
  templateId: string;
  status: 'draft' | 'sent' | 'signed' | 'active' | 'completed' | 'terminated';
  content: string;
  variables: Record<string, string>;
  signatures: {
    client?: {
      signedAt: Date;
      ipAddress: string;
      userAgent: string;
    };
    contractor?: {
      signedAt: Date;
      ipAddress: string;
      userAgent: string;
    };
  };
  milestones: PaymentMilestone[];
  createdAt: Date;
  signedAt?: Date;
  expiresAt?: Date;
}
