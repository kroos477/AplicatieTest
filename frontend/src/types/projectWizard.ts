export interface ProjectWizardData {
  // Step 0: Ideea Inițială
  projectIdea: {
    description: string;
    type: 'casa' | 'apartament' | 'garaj' | 'extensie' | 'renovare' | 'alta';
    budget: number;
    location: string;
    surface: number;
    photos?: string[];
    voiceNote?: string;
  };

  // Step 1: Planificare Tehnică
  technicalDetails: {
    constructionType: 'noua' | 'renovare' | 'extensie';
    surface: number;
    rooms: number;
    bathrooms: number;
    floors: number;
    material: 'caramida' | 'bca' | 'lemn' | 'metal' | 'alta';
    insulation: 'standard' | 'premium' | 'pasiv';
    heating: 'gaz' | 'electric' | 'pompa_caldura' | 'centrala_peleti' | 'alta';
    renewable: {
      solarPanels: boolean;
      windTurbine: boolean;
      rainwater: boolean;
    };
  };

  // Step 2: Documente & Avize
  documents: {
    landRegistry: {
      hasCertificate: boolean;
      number?: string;
      file?: string;
    };
    urbanismCertificate: {
      hasCertificate: boolean;
      number?: string;
      file?: string;
    };
    propertyDeed: {
      hasDeed: boolean;
      number?: string;
      file?: string;
    };
    topography: {
      hasTopo: boolean;
      file?: string;
    };
  };

  // Step 3: Buget & Finanțare
  budget: {
    totalBudget: number;
    materialBudget: number;
    laborBudget: number;
    permitBudget: number;
    contingency: number;
    financing: {
      type: 'cash' | 'credit' | 'pnrr' | 'casa_verde' | 'mixt';
      bank?: string;
      creditAmount?: number;
      interest?: number;
    };
  };

  // Step 4: Timeline
  timeline: {
    startDate: Date;
    endDate: Date;
    phases: {
      planning: { duration: number; startDate: Date };
      permits: { duration: number; startDate: Date };
      materials: { duration: number; startDate: Date };
      construction: { duration: number; startDate: Date };
      finishing: { duration: number; startDate: Date };
    };
  };

  // Step 5: Preferințe Suplimentare
  preferences: {
    ecoFriendly: boolean;
    smartHome: boolean;
    accessibility: boolean;
    style: 'modern' | 'traditional' | 'minimalist' | 'rustic' | 'alta';
    priority: 'cost' | 'time' | 'quality' | 'eco';
  };
}

export interface WizardStep {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  completed: boolean;
  required: boolean;
  estimatedTime: string;
}

export interface ProjectWizardProps {
  initialData?: Partial<ProjectWizardData>;
  onComplete: (data: ProjectWizardData) => void;
  onStepChange?: (step: number) => void;
  onSaveDraft?: (data: Partial<ProjectWizardData>) => void;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ProjectFeasibility {
  score: number; // 0-100
  issues: string[];
  recommendations: string[];
  estimatedCost: {
    min: number;
    max: number;
    currency: string;
  };
  estimatedDuration: {
    min: number;
    max: number;
    unit: 'weeks' | 'months';
  };
  eligibility: {
    pnrr: boolean;
    casaVerde: boolean;
    localPrograms: string[];
  };
}
