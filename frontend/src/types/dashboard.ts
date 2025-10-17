export interface Project {
  _id: string;
  userId: string;
  title: string;
  description: string;
  type: 'casa' | 'apartament' | 'spatiu_comercial' | 'industrial';
  status: 'idea' | 'planning' | 'in_progress' | 'completed' | 'cancelled';
  location: {
    address: string;
    city: string;
    county: string;
  };
  budget: {
    min: number;
    max: number;
    currency: string;
  };
  technical: {
    isEco: boolean;
    squareMeters?: number;
    floors?: number;
  };
  timeline: Array<{
    step: number;
    stepName: string;
    status: 'not_started' | 'in_progress' | 'completed';
    _id: string;
  }>;
  documents: Array<{
    _id: string;
    status: 'pending' | 'approved' | 'rejected';
    uploadedAt: string;
    type?: string;
  }>;
  materials: Array<MaterialItem>;
  bidsCount: number;
  isPublic: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  estimatedPrice: number;
  status: 'in_stock' | 'ordered' | 'pending';
  supplier?: string;
  deliveryDate?: string;
}

export interface ProjectProgress {
  projectId: string;
  progress: number;
  status: 'on_track' | 'delayed' | 'at_risk';
  completedSteps: number;
  totalSteps: number;
  delayPrediction?: {
    probability: number;
    estimatedDays: number;
    reasons: string[];
  };
  nextMilestone?: {
    name: string;
    dueDate: string;
  };
}

export interface DocumentStatus {
  id: string;
  projectId: string;
  name: string;
  status: 'pending_signature' | 'approved' | 'rejected' | 'expiring_soon';
  category: 'permit' | 'contract' | 'invoice' | 'other';
  expiryDate?: string;
  signedBy?: string;
  uploadedAt: string;
}

export interface DashboardStats {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalBudget: number;
  totalArea: number;
  averageProgress: number;
  thisMonthBudget: number;
  thisMonthProjects: number;
  delayPrediction: {
    hasDelay: boolean;
    probability: number;
    estimatedDays: number;
  };
  materialsStatus: {
    totalMaterials: number;
    materialsInStock: number;
    materialsOrdered: number;
    pendingDeliveries: number;
  };
  documentStatus: {
    totalDocuments: number;
    pendingSignatures: number;
    expiringPermits: number;
  };
}

export interface DashboardData {
  stats: DashboardStats;
  projects: Project[];
  recentActivities: Array<{
    id: string;
    type: 'project_update' | 'document_status' | 'material_delivery' | 'bid_received';
    projectId: string;
    description: string;
    timestamp: string;
    metadata?: Record<string, any>;
  }>;
}

export interface LoadingState {
  stats: boolean;
  projects: boolean;
  materials: boolean;
  documents: boolean;
}

export interface ErrorState {
  stats?: string;
  projects?: string;
  materials?: string;
  documents?: string;
}
    estimatedDays?: number;
  };
  materialsStatus?: {
    totalMaterials: number;
    materialsInStock: number;
    materialsOrdered: number;
    pendingDeliveries: number;
  };
  documentStatus?: {
    totalDocuments: number;
    pendingSignatures: number;
    expiringPermits: number;
  };
}

export interface LoadingState {
  stats: boolean;
  materials: boolean;
  documents: boolean;
  ai: boolean;
}

export interface ErrorState {
  stats?: string;
  materials?: string;
  documents?: string;
  ai?: string;
}