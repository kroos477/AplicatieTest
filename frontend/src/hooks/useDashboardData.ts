import { useState, useCallback, useEffect } from 'react';
import {
  DashboardStats,
  LoadingState,
  ErrorState,
  Project,
  DocumentStatus,
  MaterialItem
} from '@/src/types/dashboard';
import { executionMonitoringService } from '@/src/services/executionMonitoringService';
import { budgetEstimationService } from '@/src/services/budgetEstimationService';
import { materialsGenerationService } from '@/src/services/materialsGenerationService';
import { documentGenerationService } from '@/src/services/documentGenerationService';

const initialLoadingState: LoadingState = {
  stats: true,
  materials: true,
  documents: true,
  ai: true,
  projects: true
};

const initialStats: DashboardStats = {
  totalProjects: 0,
  activeProjects: 0,
  completedProjects: 0,
  totalBudget: 0,
  totalArea: 0,
  averageProgress: 0,
  thisMonthBudget: 0,
  thisMonthProjects: 0,
  delayPrediction: {
    hasDelay: false,
    probability: 0,
    estimatedDays: 0
  },
  materialsStatus: {
    totalMaterials: 0,
    materialsInStock: 0,
    materialsOrdered: 0,
    pendingDeliveries: 0
  },
  documentStatus: {
    totalDocuments: 0,
    pendingSignatures: 0,
    expiringPermits: 0
  }
};

import { checkLoadingState } from '../utils/debug';

export function useDashboardData() {
  const [stats, setStats] = useState<DashboardStats>(initialStats);
  const [loading, setLoading] = useState<LoadingState>(initialLoadingState);
  const [error, setError] = useState<ErrorState>({});
  const [refreshing, setRefreshing] = useState(false);

  // Debug loading state
  useEffect(() => {
    checkLoadingState(loading);
  }, [loading]);

  // Load data on mount
  useEffect(() => {
    console.log('Loading dashboard data...');
    loadAllData().catch(err => {
      console.error('Error loading dashboard data:', err);
      setError(prev => ({
        ...prev,
        stats: 'Nu s-au putut încărca datele. Vă rugăm încercați din nou.'
      }));
    });
  }, []);

  const loadStats = async () => {
    try {
      setLoading(prev => ({ ...prev, stats: true }));

      // Load project data with fallback to empty array
      let projectsData: any[] = [];
      try {
        projectsData = await executionMonitoringService.getProjectsProgress();
      } catch (apiError) {
        console.warn('API not available, using fallback data:', apiError);
        // Use fallback data when API is not available
        projectsData = [];
      }

      const activeProjects = projectsData.filter(p => p.status === 'active');
      const completedProjects = projectsData.filter(p => p.status === 'completed');

      // Calculate average progress
      const avgProgress = projectsData.length > 0 ? projectsData.reduce(
        (sum, proj) => sum + (proj.progress || 0),
        0
      ) / projectsData.length : 0;

      // Calculate budget
      const totalBudget = projectsData.reduce(
        (sum, proj) => sum + (proj.budget?.total || 0),
        0
      );

      // Calculate delay predictions
      const avgDelayProbability = activeProjects.length > 0 ? activeProjects.reduce(
        (sum, proj) => sum + (proj.delayProbability || 0),
        0
      ) / activeProjects.length : 0;

      const maxEstimatedDelay = activeProjects.length > 0 ? Math.max(
        ...activeProjects.map(p => p.estimatedDelay || 0)
      ) : 0;

      // Update all stats at once
      setStats(prev => ({
        ...prev,
        totalProjects: projectsData.length,
        activeProjects: activeProjects.length,
        completedProjects: completedProjects.length,
        totalBudget,
        averageProgress: avgProgress,
        delayPrediction: {
          hasDelay: avgDelayProbability > 0.5,
          probability: avgDelayProbability,
          estimatedDays: maxEstimatedDelay
        }
      }));

      setError(prev => ({ ...prev, stats: undefined }));
    } catch (err) {
      console.error('Error loading stats:', err);
      setError(prev => ({
        ...prev,
        stats: 'Nu s-au putut încărca statisticile'
      }));
    } finally {
      setLoading(prev => ({ ...prev, stats: false }));
    }
  };

  const loadMaterials = async () => {
    try {
      setLoading(prev => ({ ...prev, materials: true }));

      let materialsData;
      try {
        materialsData = await materialsGenerationService.generateMaterialsList({
          projectType: 'construction',
          squareMeters: 100,
          quality: 'standard',
          location: 'București'
        });
      } catch (apiError) {
        console.warn('Materials API not available, using fallback data:', apiError);
        // Use fallback data when API is not available
        materialsData = {
          materials: [],
          totalEstimatedCost: 0,
          recommendations: []
        };
      }

      // Handle materials without status property (from materialsGenerationService)
      const materialsWithStatus = materialsData.materials.map((material: any) => ({
        ...material,
        status: material.status || 'pending' // Default to 'pending' if no status
      }));

      setStats(prev => ({
        ...prev,
        materialsStatus: {
          totalMaterials: materialsWithStatus.length,
          materialsInStock: materialsWithStatus.filter(m => m.status === 'in_stock').length,
          materialsOrdered: materialsWithStatus.filter(m => m.status === 'ordered').length,
          pendingDeliveries: materialsWithStatus.filter(m => m.status === 'pending').length
        }
      }));

      setError(prev => ({ ...prev, materials: undefined }));
    } catch (err) {
      console.error('Error loading materials:', err);
      setError(prev => ({
        ...prev,
        materials: 'Nu s-au putut încărca informațiile despre materiale'
      }));
    } finally {
      setLoading(prev => ({ ...prev, materials: false }));
    }
  };

  const loadDocuments = async () => {
    try {
      setLoading(prev => ({ ...prev, documents: true }));

      let documentsData: DocumentStatus[] = [];
      try {
        documentsData = await documentGenerationService.getAllDocuments();
      } catch (apiError) {
        console.warn('Documents API not available, using fallback data:', apiError);
        // Use fallback data when API is not available
        documentsData = [];
      }

      setStats(prev => ({
        ...prev,
        documentStatus: {
          totalDocuments: documentsData.length,
          pendingSignatures: documentsData.filter(doc =>
            doc.status === 'pending_signature'
          ).length,
          expiringPermits: documentsData.filter(doc =>
            doc.category === 'permit' && doc.status === 'expiring_soon'
          ).length
        }
      }));

      setError(prev => ({ ...prev, documents: undefined }));
    } catch (err) {
      console.error('Error loading documents:', err);
      setError(prev => ({
        ...prev,
        documents: 'Nu s-au putut încărca documentele'
      }));
    } finally {
      setLoading(prev => ({ ...prev, documents: false }));
    }
  };

  const loadAllData = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        loadStats(),
        loadMaterials(),
        loadDocuments()
      ]);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const refresh = useCallback(async () => {
    await loadAllData();
  }, [loadAllData]);

  return {
    stats,
    loading,
    error,
    refreshing,
    refresh
  };
}
