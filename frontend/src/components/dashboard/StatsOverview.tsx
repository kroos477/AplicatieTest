import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';
import ProgressRing from '@/src/components/common/ProgressRing';
import { BudgetCounter, AreaCounter, PercentageCounter } from '@/src/components/common/AnimatedCounter';

interface StatsOverviewProps {
  stats: {
    totalProjects: number;
    activeProjects: number;
    completedProjects: number;
    totalBudget: number;
    totalArea: number;
    averageProgress: number;
    thisMonthBudget: number;
    thisMonthProjects: number;
  };
  onProjectPress?: (projectId: string) => void;
}

export default function StatsOverview({ stats }: StatsOverviewProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {/* Total Projects Card */}
      <View style={styles.statCard}>
        <LinearGradient
          colors={[theme.colors.primary[400], theme.colors.primary[600]]}
          style={styles.statGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.statIcon}>🏗️</Text>
          <Text style={styles.statValue}>{stats.totalProjects}</Text>
          <Text style={styles.statLabel}>Proiecte Total</Text>
        </LinearGradient>
      </View>

      {/* Budget Card */}
      <View style={styles.statCard}>
        <LinearGradient
          colors={[theme.colors.secondary[400], theme.colors.secondary[600]]}
          style={styles.statGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.statIcon}>💰</Text>
          <BudgetCounter value={stats.totalBudget} style={styles.statValue} />
          <Text style={styles.statLabel}>Buget Total</Text>
        </LinearGradient>
      </View>

      {/* Progress Card */}
      <View style={styles.statCard}>
        <LinearGradient
          colors={[theme.colors.accent[400], theme.colors.accent[600]]}
          style={styles.statGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <ProgressRing
            progress={stats.averageProgress}
            size={60}
            strokeWidth={4}
            color="rgba(255,255,255,0.9)"
            backgroundColor="rgba(255,255,255,0.3)"
            showPercentage={false}
          >
            <Text style={styles.progressText}>
              {Math.round(stats.averageProgress)}%
            </Text>
          </ProgressRing>
          <Text style={styles.statLabel}>Progres Mediu</Text>
        </LinearGradient>
      </View>

      {/* Monthly Projects Card */}
      <View style={styles.statCard}>
        <LinearGradient
          colors={[theme.colors.success[400], theme.colors.success[600]]}
          style={styles.statGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.statIcon}>📅</Text>
          <Text style={styles.statValue}>{stats.thisMonthProjects}</Text>
          <Text style={styles.statLabel}>Luna Aceasta</Text>
        </LinearGradient>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: theme.spacing.xl,
    gap: theme.spacing.md,
  },

  statCard: {
    width: 160,
    height: 140,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.md,
  },

  statGradient: {
    flex: 1,
    padding: theme.spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statIcon: {
    fontSize: 24,
    marginBottom: theme.spacing.sm,
  },

  statValue: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '800',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },

  statLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
  },

  progressText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
});
