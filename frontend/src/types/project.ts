export interface ProjectFormData {
  // Pas 1: Idee & Evaluare
  title: string;
  description: string;
  type: 'casa' | 'gard' | 'extensie' | 'renovare' | 'altele';
  
  // Pas 2: Planificare Tehnică
  location: {
    address: string;
    city: string;
    county: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  budget: {
    min: number;
    max: number;
    currency: 'EUR' | 'RON';
  };
  technical: {
    area: number;
    floors: number;
    rooms: number;
    isEco: boolean;
  };
  timeline: {
    desiredStartDate: string;
    estimatedDuration: number;
  };
  
  // Pas 3: Documente
  documents: Array<{
    type: string;
    name: string;
    url?: string;
    status: 'pending' | 'approved' | 'rejected';
  }>;
  
  // Pas 4: Materiale
  materials: Array<{
    name: string;
    quantity: number;
    unit: string;
    estimatedPrice: number;
    vindemIeftinId?: string;
  }>;
  
  // Pas 5: Oferte (gestionat în marketplace)
  biddingPreferences: {
    autoPost: boolean;
    minCompanyRating: number;
    maxBids: number;
  };
  
  // Metadate
  requirements: string[];
  concerns: string[];
  notes: string;
}

export const WIZARD_STEPS = [
  {
    id: 0,
    title: 'Ideea Ta',
    subtitle: 'Spune-ne despre proiect',
    icon: '💡',
  },
  {
    id: 1,
    title: 'Detalii Tehnice',
    subtitle: 'Locație, buget, măsurători',
    icon: '📐',
  },
  {
    id: 2,
    title: 'Documente',
    subtitle: 'Acte necesare și avize',
    icon: '📋',
  },
  {
    id: 3,
    title: 'Materiale',
    subtitle: 'Lista de achiziții',
    icon: '🏗️',
  },
  {
    id: 4,
    title: 'Găsește Firme',
    subtitle: 'Postează și primește oferte',
    icon: '👷',
  },
  {
    id: 5,
    title: 'Revizuire',
    subtitle: 'Verifică și creează',
    icon: '✅',
  },
];