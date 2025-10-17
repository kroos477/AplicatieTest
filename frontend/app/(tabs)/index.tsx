import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useAuthStore } from '@/src/store/authStore';
import { projectService } from '@/src/services/projectService';
import { theme } from '@/src/theme';
import ModernDashboard from '@/src/components/dashboard/ModernDashboard';
import AIInsightsWidget from '@/src/components/dashboard/AIInsightsWidget';
import ActivityFeed from '@/src/components/dashboard/ActivityFeed';
import GradientButton from '@/src/components/common/GradientButton';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const router = useRouter();
  const { user, isGuest } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalProjects: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalBudget: 0,
  });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    if (isGuest) {
      setLoading(false);
      return;
    }

    try {
      const response = await projectService.getProjects();
      const projectsData = response?.data || [];
      
      setProjects(projectsData.slice(0, 3));

      const activeCount = projectsData.filter((p: any) =>
        ['planning', 'documentation', 'execution', 'permits', 'materials', 'bidding'].includes(p.status)
      ).length;

      const completedCount = projectsData.filter((p: any) =>
        p.status === 'completed'
      ).length;

      const totalBudget = projectsData.reduce((sum: number, p: any) => 
        sum + (p.budget?.max || 0), 0
      );

      setStats({
        totalProjects: projectsData.length,
        activeProjects: activeCount,
        completedProjects: completedCount,
        totalBudget,
      });
    } catch (error: any) {
      console.error('Eroare dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const quickActions = [
    {
      id: 'new-project',
      icon: '➕',
      title: 'Proiect Nou',
      subtitle: 'Creează cu AI',
      gradient: [theme.colors.primary[500], theme.colors.primary[600]] as const,
      onPress: () => router.push('/wizard/0' as any),
    },
    {
      id: 'chat',
      icon: '💬',
      title: 'Asistent AI',
      subtitle: 'Răspuns instant',
      gradient: [theme.colors.secondary[500], theme.colors.secondary[600]] as const,
      onPress: () => router.push('/(tabs)/chat'),
    },
    {
      id: 'marketplace',
      icon: '🏪',
      title: 'Marketplace',
      subtitle: 'Firme verificate',
      gradient: [theme.colors.accent[500], theme.colors.accent[600]] as const,
      onPress: () => router.push('/(tabs)/marketplace'),
    },
    {
      id: 'materials',
      icon: '🏗️',
      title: 'Materiale',
      subtitle: 'Prețuri live',
      gradient: ['#8B5CF6', '#7C3AED'] as const,
      onPress: () => router.push('/(tabs)/chat'),
    },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Se încarcă...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Prepare data for ModernDashboard
  const dashboardStats = {
    totalProjects: stats.totalProjects,
    activeProjects: stats.activeProjects,
    completedProjects: stats.completedProjects,
    totalBudget: stats.totalBudget,
    totalArea: projects.reduce((sum, p) => sum + (p.technical?.area || 0), 0),
    averageProgress: projects.length > 0
      ? Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / projects.length)
      : 0,
    thisMonthBudget: stats.totalBudget * 0.3, // Mock data - replace with real monthly data
    thisMonthProjects: Math.floor(stats.totalProjects * 0.4), // Mock data - replace with real monthly data
  };

  console.log('Dashboard Stats:', dashboardStats);
  console.log('Projects Data:', projects);
  console.log('Stats State:', stats);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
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
        {/* Modern Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>
                {isGuest ? 'Bună!' : `Bună, ${user?.profile.firstName}!`}
              </Text>
              <Text style={styles.subtitle}>
                {isGuest
                  ? 'Explorează funcțiile gratuit'
                  : 'Ce construim astăzi?'
                }
              </Text>
            </View>
            <TouchableOpacity
              style={styles.profileButton}
              onPress={() => router.push('/(tabs)/profile')}
            >
              <LinearGradient
                colors={[theme.colors.primary[400], theme.colors.primary[600]]}
                style={styles.profileGradient}
              >
                <Text style={styles.profileIcon}>
                  {isGuest ? '👤' : user?.profile.firstName?.charAt(0).toUpperCase()}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>

        {/* Guest CTA */}
        {isGuest && (
          <TouchableOpacity
            style={styles.guestCTA}
            onPress={() => router.push('/(auth)/signup')}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={[theme.colors.secondary[500], theme.colors.secondary[600]]}
              style={styles.guestGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.guestContent}>
                <View style={styles.guestIconContainer}>
                  <Text style={styles.guestIcon}>⭐</Text>
                </View>
                <View style={styles.guestText}>
                  <Text style={styles.guestTitle}>Creează cont gratuit</Text>
                  <Text style={styles.guestSubtitle}>
                    Salvează proiecte • Primește oferte • Acces prioritar
                  </Text>
                </View>
                <Text style={styles.guestArrow}>→</Text>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Modern Dashboard for authenticated users */}
        {!isGuest && !loading && (
          <View style={styles.dashboardContainer}>
            <ModernDashboard
              stats={dashboardStats}
              onCreateProject={() => router.push('/wizard/0' as any)}
              onViewProjects={() => router.push('/(tabs)/projects')}
              onViewMarketplace={() => router.push('/(tabs)/marketplace')}
            />
          </View>
        )}

        {/* AI Insights Widget */}
        {!isGuest && (
          <View style={styles.section}>
            <AIInsightsWidget userId={user?._id} />
          </View>
        )}

        {/* Activity Feed */}
        {!isGuest && (
          <View style={styles.section}>
            <ActivityFeed userId={user?._id} />
          </View>
        )}

        {/* Recent Projects - Redesigned */}
        {!isGuest && projects.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Proiecte Recente</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/projects')}>
                <Text style={styles.seeAllButton}>Vezi toate →</Text>
              </TouchableOpacity>
            </View>

            {projects.map((project) => (
              <TouchableOpacity
                key={project._id}
                style={styles.projectCard}
                onPress={() => router.push(`/project/${project._id}`)}
                activeOpacity={0.9}
              >
                <View style={styles.projectHeader}>
                  <Text style={styles.projectTitle} numberOfLines={1}>
                    {project.title}
                  </Text>
                  <View style={styles.projectStatus}>
                    <View style={styles.statusDot} />
                    <Text style={styles.projectStatusText}>
                      {project.status === 'planning' ? 'Planificare' :
                       project.status === 'execution' ? 'Execuție' : 'Activ'}
                    </Text>
                  </View>
                </View>

                <View style={styles.projectDetails}>
                  <View style={styles.projectDetail}>
                    <Text style={styles.projectDetailIcon}>📍</Text>
                    <Text style={styles.projectDetailText}>
                      {project.location?.city || 'N/A'}
                    </Text>
                  </View>
                  <View style={styles.projectDetail}>
                    <Text style={styles.projectDetailIcon}>📐</Text>
                    <Text style={styles.projectDetailText}>
                      {project.technical?.area || 0}m²
                    </Text>
                  </View>
                  <View style={styles.projectDetail}>
                    <Text style={styles.projectDetailIcon}>💰</Text>
                    <Text style={styles.projectDetailText}>
                      €{((project.budget?.max || 0) / 1000).toFixed(0)}k
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Empty State */}
        {(isGuest || projects.length === 0) && (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconContainer}>
              <LinearGradient
                colors={[theme.colors.primary[100], theme.colors.primary[200]]}
                style={styles.emptyIconGradient}
              >
                <Text style={styles.emptyIcon}>🏗️</Text>
              </LinearGradient>
            </View>
            <Text style={styles.emptyTitle}>
              {isGuest ? 'Începe primul proiect' : 'Niciun proiect încă'}
            </Text>
            <Text style={styles.emptyText}>
              {isGuest
                ? 'Vorbește cu AI-ul pentru a planifica construcția'
                : 'Creează primul proiect cu ajutorul asistentului AI'}
            </Text>
            <GradientButton
              title="Vorbește cu AI-ul"
              onPress={() => router.push('/(tabs)/chat')}
              leftIcon="💬"
              size="large"
            />
          </View>
        )}

        {/* Tip Card - Modern */}
        <View style={styles.tipCard}>
          <View style={styles.tipIconContainer}>
            <Text style={styles.tipIcon}>💡</Text>
          </View>
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Știai că...</Text>
            <Text style={styles.tipText}>
              {isGuest
                ? 'AI-ul poate estima costuri și recomanda materiale gratuit!'
                : 'Poți primi oferte de la 5+ firme verificate simultan?'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing['3xl'],
  },
  
  // Header Styles
  header: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing['2xl'],
    backgroundColor: theme.colors.background.primary,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
    letterSpacing: theme.typography.letterSpacing.tight,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  profileButton: {
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.md,
  },
  profileGradient: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIcon: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.inverse,
  },
  
  // Guest CTA
  guestCTA: {
    marginHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing['2xl'],
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.lg,
  },
  guestGradient: {
    padding: theme.spacing.xl,
    borderRadius: theme.borderRadius.xl,
  },
  guestContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  guestIconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  guestIcon: {
    fontSize: 24,
  },
  guestText: {
    flex: 1,
  },
  guestTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  guestSubtitle: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  guestArrow: {
    fontSize: 28,
    color: theme.colors.text.inverse,
    fontWeight: 'bold',
  },
  
  // Stats Container - Modern
  statsContainer: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing['2xl'],
  },
  statsRow: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  statsColumn: {
    flex: 1,
    gap: theme.spacing.md,
  },
  statCard: {
    flex: 1,
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  statCardLarge: {
    flex: 1.2,
    alignItems: 'flex-start',
  },
  statIconContainer: {
    marginBottom: theme.spacing.md,
  },
  statIconGradient: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 28,
  },
  statValue: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '600',
  },
  budgetCard: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  budgetGradient: {
    padding: theme.spacing.xl,
    alignItems: 'center',
  },
  budgetLabel: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
    marginBottom: theme.spacing.xs,
  },
  budgetValue: {
    fontSize: theme.typography.sizes['4xl'],
    fontWeight: '800',
    color: theme.colors.text.inverse,
  },
  
  // Section
  section: {
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing['3xl'],
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  seeAllButton: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  
  // Actions Grid - Modern
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  actionCard: {
    width: (width - theme.spacing.xl * 2 - theme.spacing.md) / 2,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  actionCardLeft: {},
  actionCardRight: {},
  actionGradient: {
    padding: theme.spacing.xl,
    minHeight: 160,
    justifyContent: 'space-between',
  },
  actionIconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  actionIcon: {
    fontSize: 28,
  },
  actionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  actionSubtitle: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  
  // Project Card - Modern
  projectCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.md,
    ...theme.shadows.sm,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  projectTitle: {
    flex: 1,
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginRight: theme.spacing.md,
  },
  projectStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary[500],
    marginRight: theme.spacing.xs,
  },
  projectStatusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '600',
    color: theme.colors.primary[700],
  },
  projectDetails: {
    flexDirection: 'row',
    gap: theme.spacing.lg,
  },
  projectDetail: {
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
  
  // Empty State - Modern
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing['5xl'],
    paddingHorizontal: theme.spacing['3xl'],
  },
  emptyIconContainer: {
    marginBottom: theme.spacing['2xl'],
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.md,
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
  
  // Dashboard Container
  dashboardContainer: {
    paddingHorizontal: theme.spacing.xl,
  },

  // Tip Card - Modern
  tipCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.accent[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.xl,
    marginHorizontal: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.accent[200],
  },
  tipIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.accent[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  tipIcon: {
    fontSize: 20,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.accent[900],
    marginBottom: theme.spacing.xs,
  },
  tipText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.accent[800],
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.sm,
  },
});
