import React from 'react';
import { View, ScrollView, Text, TouchableOpacity, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import MaterialIcon from '@expo/vector-icons/MaterialIcons';
import { StatBox } from './components/StatBox';
import { CircularProgress } from './components/CircularProgress';
import LoadingCard from '../common/LoadingCard';
import ErrorCard from '../common/ErrorCard';
import { useDashboardData } from '../../hooks/useDashboardData';
import { formatCurrency } from '../../utils/formatters';
import * as haptics from 'expo-haptics';
import { useTheme } from '../../hooks/useTheme';
import { styles } from './styles';

import type { DashboardStats } from '../../types/dashboard';

export default function ModernDashboard() {
  const router = useRouter();
  const theme = useTheme();
  const { 
    stats,
    loading, 
    error, 
    refreshing,
    refresh
  } = useDashboardData();

  const handleNavigate = async (
    route: '/wizard/new-project' | '/projects' | '/marketplace',
    hapticType?: 'light' | 'medium'
  ) => {
    if (hapticType) {
      await haptics.selectionAsync();
    }
    router.push(route);
  };

  const handleRefreshData = async () => {
    if (refresh) {
      await refresh();
    }
  };

  if (loading?.stats) {
    return <LoadingCard message="Se încarcă datele..." />;
  }

  if (error?.stats) {
    return <ErrorCard 
      title="Eroare"
      message={error.stats} 
      onRetry={refresh}
    />;
  }

  return (
    <ScrollView 
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefreshData}
        />
      }
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          Tablou de Bord
        </Text>
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={() => handleNavigate('/wizard/new-project', 'medium')}
          >
            <MaterialIcon name="add" size={24} color="#FFFFFF" />
            <Text style={styles.buttonText}>Proiect Nou</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={() => handleNavigate('/projects', 'light')}
          >
            <MaterialIcon name="folder" size={24} color="#FFFFFF" />
            <Text style={styles.buttonText}>Vezi Proiecte</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsCard}>
        <View style={styles.cardContent}>
          <View style={styles.statsRow}>
            <StatBox
              title="Proiecte Active"
              value={stats.activeProjects}
              icon="construction"
              trend={stats.thisMonthProjects > 0 ? 'up' : 'down'}
            />
            <StatBox
              title="Buget Total"
              value={formatCurrency(stats.totalBudget)}
              icon="account-balance"
              trend={stats.thisMonthBudget > 0 ? 'up' : 'down'}
            />
          </View>
          <View style={styles.statsRow}>
            <StatBox
              title="Proiecte Finalizate"
              value={stats.completedProjects}
              icon="check-circle"
            />
            <StatBox
              title="Progres Mediu"
              value={`${stats.averageProgress}%`}
              icon="trending-up"
            />
          </View>
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.card, styles.materialsCard]}>
          <View style={styles.cardContent}>
            <View style={styles.cardTitleContainer}>
              <MaterialIcon name="inventory" size={24} color={theme.colors.primary[700]} />
              <Text style={styles.cardTitle}>
                Materiale
              </Text>
            </View>
            <View style={styles.materialsStats}>
              <CircularProgress
                value={stats.materialsStatus.materialsInStock}
                total={stats.materialsStatus.totalMaterials}
                size={80}
                title="În Stoc"
              />
              <CircularProgress
                value={stats.materialsStatus.materialsOrdered}
                total={stats.materialsStatus.totalMaterials}
                size={80}
                title="Comandate"
              />
              <CircularProgress
                value={stats.materialsStatus.pendingDeliveries}
                total={stats.materialsStatus.totalMaterials}
                size={80}
                title="În Livrare"
              />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.row}>
        <View style={[styles.card, styles.documentsCard]}>
          <View style={styles.cardContent}>
            <View style={styles.cardTitleContainer}>
              <MaterialIcon name="description" size={24} color={theme.colors.primary[700]} />
              <Text style={styles.cardTitle}>
                Documente
              </Text>
            </View>
            <View style={styles.documentsStats}>
              <StatBox
                title="Total"
                value={stats.documentStatus.totalDocuments}
                icon="description"
                size="small"
              />
              <StatBox
                title="De Semnat"
                value={stats.documentStatus.pendingSignatures}
                icon="edit"
                size="small"
                status={stats.documentStatus.pendingSignatures > 0 ? 'warning' : 'normal'}
              />
              <StatBox
                title="Autorizații"
                value={stats.documentStatus.expiringPermits}
                icon="gavel"
                size="small"
                status={stats.documentStatus.expiringPermits > 0 ? 'warning' : 'normal'}
              />
            </View>
          </View>
        </View>
      </View>

      {stats.delayPrediction?.hasDelay && (
        <View style={styles.row}>
          <View style={[styles.card, styles.warningCard]}>
            <View style={styles.cardContent}>
              <View style={styles.warningHeader}>
                <MaterialIcon name="warning" size={24} color={theme.colors.error[500]} />
                <Text style={styles.warningTitle}>
                  Risc de Întârziere Detectat
                </Text>
              </View>
              <Text style={styles.warningText}>
                Există o probabilitate de {stats.delayPrediction.probability}% pentru
                o întârziere de aproximativ {stats.delayPrediction.estimatedDays} zile
                în proiectele active.
              </Text>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}
