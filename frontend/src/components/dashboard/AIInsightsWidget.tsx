import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

interface AIInsight {
  id: string;
  type: 'tip' | 'warning' | 'opportunity' | 'recommendation';
  title: string;
  message: string;
  action?: {
    label: string;
    onPress: () => void;
  };
}

interface Props {
  userId?: string;
}

export default function AIInsightsWidget({ userId }: Props) {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    loadInsights();
    // Auto-rotate insights every 10 seconds
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % Math.max(insights.length, 1));
    }, 10000);

    return () => clearInterval(interval);
  }, [insights.length]);

  const loadInsights = async () => {
    // Simulate AI insights (in real app, fetch from backend)
    setTimeout(() => {
      const mockInsights: AIInsight[] = [
        {
          id: '1',
          type: 'tip',
          title: '💡 Sfat Zilnic',
          message: 'Materialele sunt cu 15% mai ieftine marți-joi. Planifică comenzile strategic!',
        },
        {
          id: '2',
          type: 'opportunity',
          title: '🎯 Oportunitate PNRR',
          message: 'Proiectul tău se califică pentru fonduri PNRR - până la 50.000€ nerambursabil!',
          action: {
            label: 'Vezi eligibilitate',
            onPress: () => console.log('Check PNRR'),
          },
        },
        {
          id: '3',
          type: 'recommendation',
          title: '⭐ Recomandare AI',
          message: 'Bazat pe bugetul tău, recomand 3 firme locale cu rating 4.8+. Vezi oferte!',
          action: {
            label: 'Vezi firme',
            onPress: () => console.log('View companies'),
          },
        },
        {
          id: '4',
          type: 'warning',
          title: '⚠️ Atenție',
          message: 'Prețurile la ciment au crescut cu 8% luna aceasta. Comandă acum pentru proiect!',
        },
      ];

      setInsights(mockInsights);
      setLoading(false);
    }, 1000);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={theme.colors.secondary[500]} />
        </View>
      </View>
    );
  }

  if (insights.length === 0) return null;

  const currentInsight = insights[currentIndex];
  const gradientColors = getGradientForType(currentInsight.type);

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={gradientColors}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.header}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>AI</Text>
          </View>
          <View style={styles.dots}>
            {insights.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentIndex && styles.dotActive,
                ]}
              />
            ))}
          </View>
        </View>

        <Text style={styles.title}>{currentInsight.title}</Text>
        <Text style={styles.message}>{currentInsight.message}</Text>

        {currentInsight.action && (
          <TouchableOpacity
            style={styles.actionButton}
            onPress={currentInsight.action.onPress}
            activeOpacity={0.8}
          >
            <Text style={styles.actionButtonText}>
              {currentInsight.action.label} →
            </Text>
          </TouchableOpacity>
        )}

        {/* Navigation */}
        <View style={styles.navigation}>
          <TouchableOpacity
            onPress={() =>
              setCurrentIndex((prev) =>
                prev === 0 ? insights.length - 1 : prev - 1
              )
            }
            style={styles.navButton}
          >
            <Text style={styles.navButtonText}>‹</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              setCurrentIndex((prev) => (prev + 1) % insights.length)
            }
            style={styles.navButton}
          >
            <Text style={styles.navButtonText}>›</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

function getGradientForType(type: AIInsight['type']): [string, string] {
  switch (type) {
    case 'tip':
      return [theme.colors.secondary[500], theme.colors.secondary[600]];
    case 'warning':
      return ['#F59E0B', '#D97706'];
    case 'opportunity':
      return ['#10B981', '#059669'];
    case 'recommendation':
      return ['#8B5CF6', '#7C3AED'];
    default:
      return [theme.colors.primary[500], theme.colors.primary[600]];
  }
}

const styles = StyleSheet.create({
  container: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  loadingContainer: {
    backgroundColor: theme.colors.background.primary,
    padding: theme.spacing['2xl'],
    alignItems: 'center',
  },
  gradient: {
    padding: theme.spacing.xl,
    minHeight: 160,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  badgeText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    letterSpacing: 1,
  },
  dots: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.4)',
  },
  dotActive: {
    backgroundColor: theme.colors.text.inverse,
    width: 20,
  },
  title: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.sm,
  },
  message: {
    fontSize: theme.typography.sizes.base,
    color: 'rgba(255,255,255,0.95)',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.base,
    marginBottom: theme.spacing.md,
  },
  actionButton: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    marginTop: theme.spacing.sm,
  },
  actionButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  navigation: {
    position: 'absolute',
    right: theme.spacing.md,
    bottom: theme.spacing.md,
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text.inverse,
  },
});
