import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { theme } from '@/src/theme';
import ProgressRing from '@/src/components/common/ProgressRing';
import { BudgetCounter, AreaCounter } from '@/src/components/common/AnimatedCounter';

const { width } = Dimensions.get('window');

interface ProjectCardProps {
  project: {
    _id: string;
    title: string;
    status: string;
    progress?: number;
    location?: {
      city?: string;
      county?: string;
    };
    technical?: {
      area?: number;
      floors?: number;
    };
    budget?: {
      min?: number;
      max?: number;
      currency?: string;
    };
    createdAt?: string;
  };
  onPress?: () => void;
}

export default function ProjectCard({ project, onPress }: ProjectCardProps) {
  const router = useRouter();

  const handlePress = () => {
    if (onPress) {
      onPress();
    } else {
      router.push(`/project/${project._id}`);
    }
  };

  const getStatusColor = () => {
    switch (project.status) {
      case 'planning':
        return ['#F59E0B', '#D97706'];
      case 'documentation':
        return ['#8B5CF6', '#7C3AED'];
      case 'execution':
        return ['#10B981', '#059669'];
      case 'completed':
        return ['#22C55E', '#16A34A'];
      default:
        return [theme.colors.primary[500], theme.colors.primary[600]];
    }
  };

  const getStatusText = () => {
    switch (project.status) {
      case 'planning':
        return 'Planificare';
      case 'documentation':
        return 'Documentație';
      case 'execution':
        return 'Execuție';
      case 'completed':
        return 'Finalizat';
      default:
        return 'Activ';
    }
  };

  const progress = project.progress || 0;
  const colors = getStatusColor();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <LinearGradient
        colors={colors}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {project.title}
            </Text>
            <View style={styles.statusBadge}>
              <Text style={styles.statusText}>{getStatusText()}</Text>
            </View>
          </View>
        </View>

        {/* Progress Ring */}
        <View style={styles.progressContainer}>
          <ProgressRing
            progress={progress}
            size={80}
            strokeWidth={6}
            color="rgba(255,255,255,0.9)"
            backgroundColor="rgba(255,255,255,0.3)"
            showPercentage={false}
          >
            <Text style={styles.progressText}>
              {Math.round(progress)}%
            </Text>
          </ProgressRing>
        </View>

        {/* Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>📍</Text>
              <Text style={styles.detailText}>
                {project.location?.city || 'N/A'}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>📐</Text>
              <AreaCounter
                value={project.technical?.area || 0}
                style={styles.detailText}
              />
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>💰</Text>
              <BudgetCounter
                value={project.budget?.max || 0}
                style={styles.detailText}
              />
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.detailIcon}>🏠</Text>
              <Text style={styles.detailText}>
                {project.technical?.floors || 1} etaj{e}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Button */}
        <View style={styles.actionContainer}>
          <Text style={styles.actionText}>
            Vezi detalii →
          </Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: (width - theme.spacing.xl * 2 - theme.spacing.md) / 2,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  gradient: {
    padding: theme.spacing.lg,
    minHeight: 200,
    justifyContent: 'space-between',
  },

  // Header
  header: {
    marginBottom: theme.spacing.md,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginRight: theme.spacing.sm,
  },
  statusBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  statusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '600',
    color: theme.colors.text.inverse,
  },

  // Progress
  progressContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  progressText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },

  // Details
  detailsContainer: {
    flex: 1,
    marginBottom: theme.spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.sm,
  },
  detailItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 12,
    marginRight: theme.spacing.xs,
  },
  detailText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },

  // Action
  actionContainer: {
    alignItems: 'center',
  },
  actionText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.inverse,
    opacity: 0.8,
  },
});
