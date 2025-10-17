import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import MaterialsOverview from '@/src/components/project/MaterialsOverview';
import BudgetAnalytics from '@/src/components/project/BudgetAnalytics';
import AIInsights from '@/src/components/project/AIInsights';
import Button from '@/src/components/common/Button';
import { Ionicons } from '@expo/vector-icons';
import { aiService } from '@/src/services/aiService';
import { budgetEstimationService } from '@/src/services/budgetEstimationService';
import { materialsGenerationService } from '@/src/services/materialsGenerationService';
import { documentGenerationService } from '@/src/services/documentGenerationService';
import { executionMonitoringService } from '@/src/services/executionMonitoringService';
import { projectService } from '@/src/services/projectService';
import { theme } from '@/src/theme';

type DocumentStatus = 'pending' | 'approved' | 'rejected';

type Quality = 'basic' | 'standard' | 'premium';

type ServiceQuality = 'basic' | 'premium' | 'medium';

interface ProjectDocument {
  id: string;
  title: string;
  date: string;
  status: DocumentStatus;
  type: string;
}

interface ServiceMaterialItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  category?: string;
}

interface MaterialItem extends ServiceMaterialItem {
  price: number;
}

interface BudgetData {
  totalEstimated: number;
  totalSpent: number;
  monthlySpending: Array<{
    month: string;
    amount: number;
  }>;
  categories: Array<{
    name: string;
    amount: number;
    percentage: number;
  }>;
}

interface MaterialsData {
  materials: MaterialItem[];
  totalEstimatedCost: number;
  recommendations: string[];
}

interface AIAnalysis {
  defects: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high';
    location: string;
    recommendations: string[];
  }>;
  qualityScore: number;
  progressPrediction?: {
    onTrack: boolean;
    completionDate: string;
    confidence: number;
    potentialDelays: string[];
  };
  recommendations: string[];
}

interface ProjectData {
  materials: MaterialsData;
  budgetData: BudgetData;
  documents: ProjectDocument[];
  aiAnalysis: AIAnalysis;
}

interface ProjectDetailsScreenProps {
  projectId: string;
}

export default function ProjectDetailsScreen({ projectId }: ProjectDetailsScreenProps) {
  const router = useRouter();
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [projectData, setProjectData] = useState<ProjectData>({
    materials: {
      materials: [],
      totalEstimatedCost: 0,
      recommendations: []
    },
    budgetData: {
      totalEstimated: 0,
      totalSpent: 0,
      monthlySpending: [],
      categories: []
    },
    documents: [],
    aiAnalysis: {
      defects: [],
      qualityScore: 0,
      recommendations: []
    }
  });

  useEffect(() => {
    if (projectId) {
      loadProjectData();
      console.log('🔄 Încărcare date proiect pentru ID:', projectId);
    }
  }, [projectId]);

  // Retry mechanism for loading failures
  useEffect(() => {
    if (error && retryCount < 3) {
      const timer = setTimeout(() => {
        console.log(`🔄 Reîncerc încărcarea (${retryCount + 1}/3)...`);
        setRetryCount(prev => prev + 1);
        loadProjectData();
      }, 2000); // Retry after 2 seconds
      return () => clearTimeout(timer);
    }
  }, [error, retryCount]);

  const loadProjectData = async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      setError(null);
      console.log('🔄 Încărcare date pentru proiectul:', projectId);

      // First fetch the project details
      const projectDetails = await projectService.getProject(projectId);
      console.log('📋 Detalii proiect:', projectDetails);

      if (!projectDetails) {
        throw new Error('Nu s-au putut încărca detaliile proiectului');
      }

      const [
        materialsData,
        budgetEstimate,
        documentsData,
        projectProgress,
        aiAnalysisData
      ] = await Promise.all([
        materialsGenerationService.generateMaterialsList({
          projectType: projectDetails.type || 'construction',
          squareMeters: projectDetails.technical?.area || 100,
          quality: 'standard',
          location: projectDetails.location?.city || 'București'
        }),
        budgetEstimationService.getEstimate({
          squareMeters: projectDetails.technical?.area || 100,
          constructionType: projectDetails.type || 'residential',
          location: projectDetails.location?.city || 'București',
          quality: 'standard',
          includeLabor: true
        }),
        documentGenerationService.getTemplates('construction'),
        executionMonitoringService.getProjectProgress(projectId),
        aiService.analyzeConstructionPhotos([], 'quality')
      ]);

      setProjectData({
        materials: {
          materials: (materialsData.materials || []).map((item: ServiceMaterialItem): MaterialItem => ({
            ...item,
            price: 0 // Default price since it's not provided by the service
          })),
          totalEstimatedCost: materialsData.totalEstimatedCost || 0,
          recommendations: materialsData.recommendations || []
        },
        budgetData: {
          totalEstimated: budgetEstimate.totalCost || 0,
          totalSpent: (budgetEstimate.materialsCost || 0) + (budgetEstimate.laborCost || 0),
          monthlySpending: [],
          categories: []
        },
        documents: documentsData.map((doc: { 
          id: string; 
          title: string; 
          date: string; 
          status: string; 
          type: string; 
        }) => ({
          id: doc.id,
          title: doc.title,
          date: doc.date,
          status: doc.status as DocumentStatus,
          type: doc.type
        })),
        aiAnalysis: {
          defects: (aiAnalysisData && aiAnalysisData.defects) || [],
          qualityScore: (aiAnalysisData && aiAnalysisData.qualityScore) || 85,
          progressPrediction: (aiAnalysisData && aiAnalysisData.progressPrediction) || {
            onTrack: true,
            completionDate: new Date().toISOString(),
            confidence: 0.8,
            potentialDelays: []
          },
          recommendations: (aiAnalysisData && aiAnalysisData.recommendations) || []
        }
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Eroare la încărcarea datelor');
      console.error('Error loading project data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadProjectData();
    setRefreshing(false);
  };

  const handleOrderMaterials = async () => {
    // Implementare pentru comandarea materialelor
  };

  const handleViewMaterialsDetails = () => {
    // Navigare către detalii materiale
  };

  const handleViewBudgetDetails = () => {
    // Navigare către detalii buget
  };

  const handleViewDocuments = () => {
    if (projectId) {
      router.push(`/project/${projectId}/documents`);
    }
  };

  const handleRefreshAnalysis = async () => {
    try {
      const newAnalysis = await aiService.analyzeConstructionPhotos([], 'quality');
      setProjectData(prev => ({
        ...prev,
        aiAnalysis: {
          ...prev.aiAnalysis,
          ...(newAnalysis || {}),
          defects: (newAnalysis && newAnalysis.defects) || [],
          recommendations: (newAnalysis && newAnalysis.recommendations) || []
        }
      }));
    } catch (err) {
      console.error('Error refreshing AI analysis:', err);
      // Set default values if AI analysis fails
      setProjectData(prev => ({
        ...prev,
        aiAnalysis: {
          ...prev.aiAnalysis,
          defects: [],
          qualityScore: 85,
          progressPrediction: {
            onTrack: true,
            completionDate: new Date().toISOString(),
            confidence: 0.8,
            potentialDelays: []
          },
          recommendations: []
        }
      }));
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.loadingText}>Se încarcă detaliile proiectului...</ThemedText>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.errorText}>{error}</ThemedText>
        {retryCount < 3 && (
          <ThemedText style={styles.retryText}>
            Se încearcă reîncărcarea... ({retryCount + 1}/3)
          </ThemedText>
        )}
        {retryCount >= 3 && (
          <Button 
            onPress={() => {
              setRetryCount(0);
              loadProjectData();
            }}
            title="Încearcă din nou"
          />
        )}
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      }
    >
      <MaterialsOverview
        materials={projectData.materials}
        onOrderMaterials={handleOrderMaterials}
        onViewDetails={handleViewMaterialsDetails}
      />

      <BudgetAnalytics
        budgetData={projectData.budgetData}
        onViewDetails={handleViewBudgetDetails}
      />

      <View style={styles.documentsSection}>
        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>📄 Documente</ThemedText>
          <TouchableOpacity 
            style={styles.viewAllButton}
            onPress={handleViewDocuments}
          >
            <ThemedText style={styles.viewAllText}>Vezi tot</ThemedText>
            <Ionicons name="chevron-forward" size={16} color={theme.colors.primary[600]} />
          </TouchableOpacity>
        </View>

        {projectData.documents.length > 0 ? (
          <View style={styles.documentsList}>
            {projectData.documents.slice(0, 3).map((doc: ProjectDocument, index: number) => (
              <TouchableOpacity
                key={index}
                style={styles.documentItem}
                onPress={() => handleViewDocuments()}
              >
                <Ionicons name="document-text" size={24} color={theme.colors.gray[600]} />
                <View style={styles.documentInfo}>
                  <ThemedText style={styles.documentTitle}>{doc.title}</ThemedText>
                  <ThemedText style={styles.documentMeta}>
                    {new Date(doc.date).toLocaleDateString('ro-RO')}
                  </ThemedText>
                </View>
                <View style={[
                  styles.documentStatus,
                  { backgroundColor: doc.status === 'pending' ? '#FEF3C7' : '#D1FAE5' }
                ]}>
                  <ThemedText style={[
                    styles.documentStatusText,
                    { color: doc.status === 'pending' ? '#92400E' : '#065F46' }
                  ]}>
                    {doc.status === 'pending' ? 'În așteptare' : 'Aprobat'}
                  </ThemedText>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View style={styles.emptyDocuments}>
            <ThemedText style={styles.emptyText}>Nu există documente</ThemedText>
            <Button
              title="Adaugă Document"
              onPress={handleViewDocuments}
              variant="outline"
            />
          </View>
        )}
      </View>

      <AIInsights
        analysis={projectData.aiAnalysis}
        onRefreshAnalysis={handleRefreshAnalysis}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    textAlign: 'center',
    margin: 16,
    fontSize: 16,
    color: theme.colors.gray[600],
  },
  errorText: {
    color: '#EF4444',
    textAlign: 'center',
    margin: 16,
    fontSize: 16,
  },
  retryText: {
    color: theme.colors.gray[600],
    textAlign: 'center',
    margin: 8,
    fontSize: 14,
  },
  documentsSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[600],
  },
  documentsList: {
    gap: 12,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
    gap: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  documentMeta: {
    fontSize: 12,
    color: theme.colors.gray[600],
  },
  documentStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  documentStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyDocuments: {
    alignItems: 'center',
    padding: 24,
    gap: 16,
  },
  emptyText: {
    fontSize: 14,
    color: theme.colors.gray[600],
  },
});
