import { create } from 'zustand';
import projectService from '../services/projectService';

interface Project {
  _id: string;
  userId: string;
  title: string;
  description?: string;
  projectType: string;
  location: {
    city: string;
    county: string;
    address?: string;
    coordinates?: {
      lat?: number;
      lng?: number;
    };
  };
  budget: {
    estimated: number;
    actual: number;
    currency: string;
    breakdown: {
      materials: number;
      labor: number;
      permits: number;
      other: number;
    };
  };
  details: {
    area: number;
    constructionType: string;
    ecoFriendly: boolean;
    financing: string;
    timeline: {
      startDate?: Date;
      endDate?: Date;
      estimatedDuration?: number;
    };
  };
  materials: any[];
  permits: any[];
  companies: any[];
  phase: string;
  status: string;
  progress: number;
  documents: any[];
  notes: any[];
  aiRecommendations: any[];
  createdAt: string;
  updatedAt: string;
}

interface ProjectStore {
  // State
  projects: Project[];
  currentProject: Project | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  createProject: (projectData: any) => Promise<Project>;
  fetchProjects: () => Promise<void>;
  fetchProject: (projectId: string) => Promise<void>;
  updateProject: (projectId: string, projectData: any) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  setCurrentProject: (project: Project | null) => void;
  clearError: () => void;
  reset: () => void;
}

export const useProjectStore = create<ProjectStore>((set, get) => ({
  // Initial state
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,

  // Creează un proiect nou
  createProject: async (projectData: any) => {
    set({ isLoading: true, error: null });
    
    try {
      console.log('📝 Store: Creare proiect...');
      
      const response = await projectService.createProject(projectData);
      
      console.log('✅ Store: Proiect creat:', response);
      
      const newProject = response.project;
      
      set(state => ({
        projects: [newProject, ...state.projects],
        currentProject: newProject,
        isLoading: false
      }));
      
      return newProject;
      
    } catch (error: any) {
      console.error('❌ Store: Eroare creare proiect:', error);
      set({ 
        isLoading: false, 
        error: typeof error === 'string' ? error : 'Eroare la crearea proiectului' 
      });
      throw error;
    }
  },

  // Obține toate proiectele
  fetchProjects: async () => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await projectService.getUserProjects();
      
      set({
        projects: response.projects,
        isLoading: false
      });
      
    } catch (error: any) {
      console.error('❌ Store: Eroare obținere proiecte:', error);
      set({ 
        isLoading: false, 
        error: typeof error === 'string' ? error : 'Eroare la obținerea proiectelor' 
      });
    }
  },

  // Obține un proiect specific
  fetchProject: async (projectId: string) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await projectService.getProject(projectId);
      
      set({
        currentProject: response.project,
        isLoading: false
      });
      
    } catch (error: any) {
      console.error('❌ Store: Eroare obținere proiect:', error);
      set({ 
        isLoading: false, 
        error: typeof error === 'string' ? error : 'Eroare la obținerea proiectului' 
      });
    }
  },

  // Actualizează un proiect
  updateProject: async (projectId: string, projectData: any) => {
    set({ isLoading: true, error: null });
    
    try {
      const response = await projectService.updateProject(projectId, projectData);
      
      const updatedProject = response.project;
      
      set(state => ({
        projects: state.projects.map(p => 
          p._id === projectId ? updatedProject : p
        ),
        currentProject: state.currentProject?._id === projectId 
          ? updatedProject 
          : state.currentProject,
        isLoading: false
      }));
      
    } catch (error: any) {
      console.error('❌ Store: Eroare actualizare proiect:', error);
      set({ 
        isLoading: false, 
        error: typeof error === 'string' ? error : 'Eroare la actualizarea proiectului' 
      });
      throw error;
    }
  },

  // Șterge un proiect
  deleteProject: async (projectId: string) => {
    set({ isLoading: true, error: null });
    
    try {
      await projectService.deleteProject(projectId);
      
      set(state => ({
        projects: state.projects.filter(p => p._id !== projectId),
        currentProject: state.currentProject?._id === projectId 
          ? null 
          : state.currentProject,
        isLoading: false
      }));
      
    } catch (error: any) {
      console.error('❌ Store: Eroare ștergere proiect:', error);
      set({ 
        isLoading: false, 
        error: typeof error === 'string' ? error : 'Eroare la ștergerea proiectului' 
      });
      throw error;
    }
  },

  // Setează proiectul curent
  setCurrentProject: (project: Project | null) => {
    set({ currentProject: project });
  },

  // Curăță eroarea
  clearError: () => {
    set({ error: null });
  },

  // Reset store
  reset: () => {
    set({
      projects: [],
      currentProject: null,
      isLoading: false,
      error: null
    });
  },
}));

export default useProjectStore;