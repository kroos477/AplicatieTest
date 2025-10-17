import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { theme } from '@/src/theme';

interface Activity {
  id: string;
  type: 'project' | 'bid' | 'document' | 'material' | 'message';
  title: string;
  description: string;
  timestamp: Date;
  icon: string;
  color: string;
}

interface Props {
  activities?: Activity[];
  onActivityPress?: (activity: Activity) => void;
  userId?: string;
}

export default function ActivityFeed({ activities = [], onActivityPress }: Props) {
  // Mock activities if none provided
  const displayActivities = activities.length > 0 ? activities : getMockActivities();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Activitate Recentă</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Live</Text>
          <View style={styles.pulseDot} />
        </View>
      </View>

      <ScrollView
        style={styles.feedContainer}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {displayActivities.map((activity, index) => (
          <TouchableOpacity
            key={activity.id}
            style={[
              styles.activityItem,
              index === displayActivities.length - 1 && styles.activityItemLast,
            ]}
            onPress={() => onActivityPress?.(activity)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconContainer, { backgroundColor: activity.color + '20' }]}>
              <Text style={styles.icon}>{activity.icon}</Text>
            </View>

            <View style={styles.activityContent}>
              <Text style={styles.activityTitle} numberOfLines={1}>
                {activity.title}
              </Text>
              <Text style={styles.activityDescription} numberOfLines={2}>
                {activity.description}
              </Text>
              <Text style={styles.activityTime}>
                {formatTime(activity.timestamp)}
              </Text>
            </View>

            {index < displayActivities.length - 1 && <View style={styles.timeline} />}
          </TouchableOpacity>
        ))}
      </ScrollView>

      {displayActivities.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📭</Text>
          <Text style={styles.emptyText}>Nicio activitate recentă</Text>
        </View>
      )}
    </View>
  );
}

function getMockActivities(): Activity[] {
  const now = new Date();
  return [
    {
      id: '1',
      type: 'bid',
      title: 'Ofertă nouă primită',
      description: 'SC ConstructExpert SRL - 85.000€, 16 săptămâni',
      timestamp: new Date(now.getTime() - 15 * 60 * 1000),
      icon: '💰',
      color: theme.colors.primary[500],
    },
    {
      id: '2',
      type: 'document',
      title: 'Document generat',
      description: 'Certificat Urbanism - Gata pentru descărcare',
      timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
      icon: '📄',
      color: theme.colors.secondary[500],
    },
    {
      id: '3',
      type: 'material',
      title: 'Ofertă materiale',
      description: 'Vindem-Ieftin.ro - Lista completă, discount 12%',
      timestamp: new Date(now.getTime() - 5 * 60 * 60 * 1000),
      icon: '🏗️',
      color: theme.colors.accent[500],
    },
    {
      id: '4',
      type: 'message',
      title: 'Mesaj de la firmă',
      description: 'Am putea începe lucrările săptămâna viitoare',
      timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000),
      icon: '💬',
      color: '#8B5CF6',
    },
    {
      id: '5',
      type: 'project',
      title: 'Progres actualizat',
      description: 'Casă Timișoara - 35% completat (+10% astăzi)',
      timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000),
      icon: '📊',
      color: '#10B981',
    },
  ];
}

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  const hours = Math.floor(diff / (1000 * 60 * 60));
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));

  if (minutes < 1) return 'Acum';
  if (minutes < 60) return `${minutes}m`;
  if (hours < 24) return `${hours}h`;
  if (days < 7) return `${days}z`;
  return date.toLocaleDateString('ro-RO', { month: 'short', day: 'numeric' });
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    ...theme.shadows.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    gap: theme.spacing.xs,
  },
  badgeText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '700',
    color: theme.colors.primary[600],
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: theme.colors.primary[500],
  },
  feedContainer: {
    maxHeight: 320,
  },
  activityItem: {
    flexDirection: 'row',
    paddingBottom: theme.spacing.lg,
    position: 'relative',
  },
  activityItemLast: {
    paddingBottom: 0,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  icon: {
    fontSize: 20,
  },
  activityContent: {
    flex: 1,
  },
  activityTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  activityDescription: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.sm,
    marginBottom: theme.spacing.xs,
  },
  activityTime: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.tertiary,
    fontWeight: '500',
  },
  timeline: {
    position: 'absolute',
    left: 19,
    top: 48,
    width: 2,
    height: '100%',
    backgroundColor: theme.colors.border.light,
  },
  emptyState: {
    paddingVertical: theme.spacing['3xl'],
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.md,
  },
  emptyText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
});
