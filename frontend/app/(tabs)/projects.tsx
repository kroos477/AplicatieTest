import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { projectService } from '@/src/services/projectService';
import { theme } from '@/src/theme';
import { useAuthStore } from '@/src/store/authStore';

export default function ProjectsScreen() {
  const router = useRouter();
  const { isGuest } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    if (isGuest) {
      setLoading(false);
      return;
    }

    try {
      console.log('📥 Loading projects...');
      
      const response = await projectService.getUserProjects();
      console.log('📦 Raw response:', JSON.stringify(response, null, 2));
      
      // 🔧 FIX: Handle multiple response structures robustly
      let projectsData = [];
      
      if (Array.isArray(response)) {
        // Response is directly an array
        console.log('✅ Response is array');
        projectsData = response;
      } else if (response?.data && Array.isArray(response.data)) {
        // Response has data property with array
        console.log('✅ Response has data array');
        projectsData = response.data;
      } else if (response?.projects && Array.isArray(response.projects)) {
        // Response has projects property with array
        console.log('✅ Response has projects array');
        projectsData = response.projects;
      } else {
        console.warn('⚠️ Unknown response structure:', response);
        projectsData = [];
      }
      
      console.log('✅ Projects loaded:', projectsData.length);
      console.log('📋 Projects data:', projectsData);
      
      setProjects(projectsData);
      
    } catch (error: any) {
      console.error('❌ Eroare încărcare proiecte:', error);
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadProjects();
    setRefreshing(false);
  };

  const getFilteredProjects = () => {
    console.log('🔍 Filtering projects:', {
      total: projects.length,
      activeTab,
    });
    
    if (activeTab === 'all') return projects;
    
    if (activeTab === 'active') {
      const filtered = projects.filter(p => 
        ['idea', 'planning', 'permits', 'materials', 'bidding', 'execution'].includes(p.status)
      );
      console.log('🔍 Active projects:', filtered.length);
      return filtered;
    }
    
    const filtered = projects.filter(p => p.status === 'completed');
    console.log('🔍 Completed projects:', filtered.length);
    return filtered;
  };

  const getStatusInfo = (status: string) => {
    const statusMap: any = {
      idea: {
        label: 'Idee',
        color: theme.colors.gray[500],
        icon: '💡',
      },
      planning: {
        label: 'Planificare',
        color: theme.colors.secondary[500],
        icon: '📋',
      },
      permits: {
        label: 'Autorizații',
        color: theme.colors.accent[500],
        icon: '📄',
      },
      materials: {
        label: 'Materiale',
        color: '#8B5CF6',
        icon: '🏗️',
      },
      bidding: {
        label: 'Oferte',
        color: '#F59E0B',
        icon: '📊',
      },
      execution: {
        label: 'În execuție',
        color: theme.colors.primary[500],
        icon: '🔨',
      },
      completed: {
        label: 'Finalizat',
        color: '#22C55E',
        icon: '✅',
      },
    };
    return statusMap[status] || statusMap.idea;
  };

  const filteredProjects = getFilteredProjects();

  // 🔍 DEBUG: Log state changes
  useEffect(() => {
    console.log('🔍 ===== STATE DEBUG =====');
    console.log('  - projects.length:', projects.length);
    console.log('  - activeTab:', activeTab);
    console.log('  - filteredProjects.length:', filteredProjects.length);
    console.log('  - isGuest:', isGuest);
    console.log('  - loading:', loading);
    console.log('========================');
  }, [projects, activeTab, filteredProjects.length, isGuest, loading]);

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Se încarcă proiectele...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Modern Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Proiectele Mele</Text>
          <Text style={styles.headerSubtitle}>
            {projects.length} {projects.length === 1 ? 'proiect' : 'proiecte'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/wizard/0')}
          activeOpacity={0.9}
        >
          <LinearGradient
            colors={[theme.colors.primary[500], theme.colors.primary[600]]}
            style={styles.addButtonGradient}
          >
            <Text style={styles.addButtonIcon}>+</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Tabs - Modern */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'all' && styles.tabActive]}
          onPress={() => setActiveTab('all')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.tabTextActive]}>
            Toate
          </Text>
          {activeTab === 'all' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={() => setActiveTab('active')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            Active
          </Text>
          {activeTab === 'active' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'completed' && styles.tabActive]}
          onPress={() => setActiveTab('completed')}
          activeOpacity={0.8}
        >
          <Text style={[styles.tabText, activeTab === 'completed' && styles.tabTextActive]}>
            Finalizate
          </Text>
          {activeTab === 'completed' && <View style={styles.tabIndicator} />}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary[500]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Projects List or Empty State */}
        {filteredProjects.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <LinearGradient
                colors={[theme.colors.primary[100], theme.colors.primary[200]]}
                style={styles.emptyIconGradient}
              >
                <Text style={styles.emptyIcon}>
                  {isGuest ? '🔐' : activeTab === 'completed' ? '🎉' : '🗂️'}
                </Text>
              </LinearGradient>
            </View>
            <Text style={styles.emptyTitle}>
              {isGuest
                ? 'Conectează-te pentru proiecte'
                : activeTab === 'completed'
                ? 'Niciun proiect finalizat'
                : 'Niciun proiect încă'}
            </Text>
            <Text style={styles.emptyText}>
              {isGuest
                ? 'Creează un cont gratuit pentru a salva și gestiona proiectele tale'
                : 'Începe primul tău proiect cu ajutorul AI-ului'}
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => isGuest ? router.push('/(auth)/signup') : router.push('/wizard/0')}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={[theme.colors.primary[500], theme.colors.primary[600]]}
                style={styles.emptyButtonGradient}
              >
                <Text style={styles.emptyButtonText}>
                  {isGuest ? '🔓 Creează Cont' : '➕ Proiect Nou'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.projectsList}>
            {filteredProjects.map((project, index) => {
              const statusInfo = getStatusInfo(project.status);
              
              return (
                <TouchableOpacity
                  key={project._id}
                  style={[
                    styles.projectCard,
                    index === filteredProjects.length - 1 && styles.projectCardLast,
                  ]}
                  onPress={() => router.push(`/project/${project._id}`)}
                  activeOpacity={0.9}
                >
                  {/* Project Header */}
                  <View style={styles.projectHeader}>
                    <View style={styles.projectIconContainer}>
                      <LinearGradient
                        colors={[statusInfo.color, statusInfo.color + 'DD']}
                        style={styles.projectIconGradient}
                      >
                        <Text style={styles.projectIcon}>{statusInfo.icon}</Text>
                      </LinearGradient>
                    </View>
                    <View style={styles.projectInfo}>
                      <Text style={styles.projectTitle} numberOfLines={1}>
                        {project.title}
                      </Text>
                      <View style={styles.projectStatusRow}>
                        <View
                          style={[
                            styles.projectStatus,
                            { backgroundColor: statusInfo.color + '20' },
                          ]}
                        >
                          <View
                            style={[styles.statusDot, { backgroundColor: statusInfo.color }]}
                          />
                          <Text style={[styles.projectStatusText, { color: statusInfo.color }]}>
                            {statusInfo.label}
                          </Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Project Details */}
                  <View style={styles.projectDetails}>
                    <View style={styles.projectDetailItem}>
                      <Text style={styles.projectDetailIcon}>📍</Text>
                      <Text style={styles.projectDetailText}>
                        {project.location?.city || 'N/A'}
                      </Text>
                    </View>
                    <View style={styles.projectDetailItem}>
                      <Text style={styles.projectDetailIcon}>📐</Text>
                      <Text style={styles.projectDetailText}>
                        {project.technical?.area || 0}m²
                      </Text>
                    </View>
                    <View style={styles.projectDetailItem}>
                      <Text style={styles.projectDetailIcon}>💰</Text>
                      <Text style={styles.projectDetailText}>
                        €{((project.budget?.max || 0) / 1000).toFixed(0)}k
                      </Text>
                    </View>
                  </View>

                  {/* Project Footer */}
                  <View style={styles.projectFooter}>
                    <Text style={styles.projectDate}>
                      Creat: {new Date(project.createdAt).toLocaleDateString('ro-RO')}
                    </Text>
                    {project.bidsCount > 0 && (
                      <View style={styles.bidsContainer}>
                        <Text style={styles.bidsText}>📊 {project.bidsCount} oferte</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// Styles rămân la fel...
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  
  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing['2xl'],
    backgroundColor: theme.colors.background.primary,
  },
  headerTitle: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  addButton: {
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.lg,
  },
  addButtonGradient: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonIcon: {
    fontSize: 32,
    color: theme.colors.text.inverse,
    fontWeight: '300',
  },
  
  // Tabs
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: theme.spacing.xl,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    position: 'relative',
  },
  tabActive: {},
  tabText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  tabTextActive: {
    color: theme.colors.primary[600],
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: theme.colors.primary[500],
    borderTopLeftRadius: theme.borderRadius.sm,
    borderTopRightRadius: theme.borderRadius.sm,
  },
  
  // Content
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing['3xl'],
  },
  
  // Projects List
  projectsList: {
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
  },
  projectCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  projectCardLast: {
    marginBottom: 0,
  },
  projectHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  projectIconContainer: {
    marginRight: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  projectIconGradient: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  projectIcon: {
    fontSize: 28,
  },
  projectInfo: {
    flex: 1,
  },
  projectTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  projectStatusRow: {
    flexDirection: 'row',
  },
  projectStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: theme.spacing.xs,
  },
  projectStatusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '600',
  },
  projectDetails: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
  },
  projectDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  projectDetailIcon: {
    fontSize: 14,
    marginRight: theme.spacing.xs,
  },
  projectDetailText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '600',
  },
  projectFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  projectDate: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.tertiary,
    fontWeight: '500',
  },
  bidsContainer: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  bidsText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing['5xl'],
    paddingHorizontal: theme.spacing['3xl'],
  },
  emptyIconContainer: {
    marginBottom: theme.spacing.xl,
    borderRadius: theme.borderRadius.full,
  },
  emptyIconGradient: {
    width: 96,
    height: 96,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing['2xl'],
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.base,
  },
  emptyButton: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  emptyButtonGradient: {
    paddingHorizontal: theme.spacing['2xl'],
    paddingVertical: theme.spacing.lg,
  },
  emptyButtonText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
});