import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';
import ProgressRing from '@/src/components/common/ProgressRing';
import { BudgetCounter, AreaCounter } from '@/src/components/common/AnimatedCounter';
import GradientButton from '@/src/components/common/GradientButton';

interface Props {
  project: any;
  onNavigateToMarketplace?: () => void;
  onNavigateToMaterials?: () => void;
}

export default function ProjectOverview({ project, onNavigateToMarketplace, onNavigateToMaterials }: Props) {
  const progress = project.progress || 0;
  const timeline = project.timeline || [];
  const completedSteps = timeline.filter((s: any) => s.status === 'completed').length;
  const totalSteps = timeline.length;

  return (
    <View style={styles.container}>
      {/* Progress Ring */}
      <View style={styles.progressSection}>
        <ProgressRing
          progress={progress}
          size={120}
          strokeWidth={12}
          color={theme.colors.primary[500]}
        >
          <Text style={styles.progressValue}>{progress}%</Text>
          <Text style={styles.progressLabel}>Completat</Text>
        </ProgressRing>
        
        <View style={styles.progressInfo}>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>✅</Text>
            <Text style={styles.infoText}>{completedSteps} din {totalSteps} pași</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>📅</Text>
            <Text style={styles.infoText}>
              {project.contractor?.startDate 
                ? `Început: ${new Date(project.contractor.startDate).toLocaleDateString('ro-RO')}`
                : 'Neinițiat'
              }
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoIcon}>🎯</Text>
            <Text style={styles.infoText}>
              {project.contractor?.estimatedCompletion
                ? `Finalizare: ${new Date(project.contractor.estimatedCompletion).toLocaleDateString('ro-RO')}`
                : 'Nestabilit'
              }
            </Text>
          </View>
        </View>
      </View>

      {/* Quick Stats Grid */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📍</Text>
          <Text style={styles.statValue}>{project.location?.city || 'N/A'}</Text>
          <Text style={styles.statLabel}>Locație</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>📐</Text>
          <AreaCounter value={project.technical?.area || 0} style={styles.statValue} />
          <Text style={styles.statLabel}>Suprafață</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>💰</Text>
          <BudgetCounter value={project.budget?.max || 0} style={styles.statValue} />
          <Text style={styles.statLabel}>Buget Max</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={styles.statIcon}>🏗️</Text>
          <Text style={styles.statValue}>{project.bidsCount || 0}</Text>
          <Text style={styles.statLabel}>Oferte</Text>
        </View>
      </View>

      {/* Timeline Compact */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Pași Proiect</Text>
        <View style={styles.timelineCompact}>
          {timeline.map((step: any, index: number) => (
            <TouchableOpacity
              key={index}
              style={[
                styles.timelineStep,
                step.status === 'completed' && styles.timelineStepCompleted,
                step.status === 'in_progress' && styles.timelineStepInProgress,
              ]}
              onPress={() => Alert.alert(
                `Pas ${step.step + 1}: ${step.name}`,
                `Status: ${step.status === 'completed' ? 'Completat' : step.status === 'in_progress' ? 'În desfășurare' : 'Neînceput'}\n\n${step.description || 'Descriere pas nu este disponibilă.'}`,
                [{ text: 'OK' }]
              )}
              activeOpacity={0.7}
            >
              <Text style={styles.timelineStepNumber}>{step.step + 1}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.timelineHint}>
          {completedSteps} completat • {totalSteps - completedSteps} rămas • Apasă pe un pas pentru detalii
        </Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acțiuni Rapide</Text>
        <View style={styles.actionsGrid}>
          <View style={styles.actionCard}>
            <GradientButton
              title="Vezi Oferte"
              onPress={onNavigateToMarketplace}
              leftIcon="💰"
              size="small"
              style={styles.actionButton}
            />
            <Text style={styles.actionCount}>{project.bidsCount || 0} oferte</Text>
          </View>

          <View style={styles.actionCard}>
            <GradientButton
              title="Materiale"
              onPress={onNavigateToMaterials}
              variant="secondary"
              leftIcon="🏗️"
              size="small"
              style={styles.actionButton}
            />
            <Text style={styles.actionCount}>Vezi listă</Text>
          </View>
        </View>
      </View>

      {/* Budget Summary */}
      <View style={styles.budgetCard}>
        <View style={styles.budgetHeader}>
          <Text style={styles.budgetTitle}>Buget Proiect</Text>
          <Text style={styles.budgetAmount}>
            €{(project.budget?.min || 0).toLocaleString()} - €{(project.budget?.max || 0).toLocaleString()}
          </Text>
        </View>
        <View style={styles.budgetBar}>
          <View style={[styles.budgetProgress, { width: '0%' }]} />
        </View>
        <Text style={styles.budgetHint}>
          €0 cheltuit • €{(project.budget?.max || 0).toLocaleString()} disponibil
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.xl,
    gap: theme.spacing.xl,
  },
  
  // Progress Section
  progressSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xl,
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    ...theme.shadows.md,
  },
  progressRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  progressGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: theme.colors.background.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressValue: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
  },
  progressLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '600',
  },
  progressInfo: {
    flex: 1,
    gap: theme.spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  infoIcon: {
    fontSize: 16,
  },
  infoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  
  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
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
  statIcon: {
    fontSize: 24,
    marginBottom: theme.spacing.sm,
  },
  statValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  
  // Section
  section: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    ...theme.shadows.sm,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  
  // Timeline Compact
  timelineCompact: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  timelineStep: {
    flex: 1,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
  },
  timelineStepCompleted: {
    backgroundColor: theme.colors.primary[500],
  },
  timelineStepInProgress: {
    backgroundColor: theme.colors.secondary[500],
  },
  timelineStepNumber: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  timelineHint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  
  // Actions Grid
  actionsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  actionCard: {
    flex: 1,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  actionGradient: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 32,
    marginBottom: theme.spacing.sm,
  },
  actionTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  actionCount: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  
  // Budget Card
  budgetCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    ...theme.shadows.sm,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  budgetTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  budgetAmount: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '800',
    color: theme.colors.primary[600],
  },
  budgetBar: {
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.sm,
    overflow: 'hidden',
  },
  budgetProgress: {
    height: '100%',
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.borderRadius.sm,
  },
  budgetHint: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
});
