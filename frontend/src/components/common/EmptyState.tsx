import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

interface Props {
  icon?: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  variant?: 'default' | 'error' | 'success' | 'warning';
}

export default function EmptyState({
  icon = '📭',
  title,
  message,
  actionLabel,
  onAction,
  secondaryActionLabel,
  onSecondaryAction,
  variant = 'default',
}: Props) {
  const gradientColors = getGradientForVariant(variant);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Icon */}
        <View style={styles.iconContainer}>
          <LinearGradient
            colors={gradientColors}
            style={styles.iconGradient}
          >
            <Text style={styles.icon}>{icon}</Text>
          </LinearGradient>
        </View>

        {/* Title */}
        <Text style={styles.title}>{title}</Text>

        {/* Message */}
        <Text style={styles.message}>{message}</Text>

        {/* Actions */}
        {(actionLabel || secondaryActionLabel) && (
          <View style={styles.actionsContainer}>
            {actionLabel && onAction && (
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={onAction}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={[theme.colors.primary[500], theme.colors.primary[600]]}
                  style={styles.primaryButtonGradient}
                >
                  <Text style={styles.primaryButtonText}>{actionLabel}</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {secondaryActionLabel && onSecondaryAction && (
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={onSecondaryAction}
                activeOpacity={0.8}
              >
                <Text style={styles.secondaryButtonText}>{secondaryActionLabel}</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
    </View>
  );
}

function getGradientForVariant(variant: Props['variant']): [string, string] {
  switch (variant) {
    case 'error':
      return [theme.colors.error + '20', theme.colors.error + '30'];
    case 'success':
      return ['#10B98120', '#10B98130'];
    case 'warning':
      return ['#F59E0B20', '#F59E0B30'];
    default:
      return [theme.colors.gray[100], theme.colors.gray[200]];
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing['3xl'],
    paddingVertical: theme.spacing['5xl'],
  },
  content: {
    alignItems: 'center',
    maxWidth: 400,
  },
  iconContainer: {
    marginBottom: theme.spacing['2xl'],
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.md,
  },
  iconGradient: {
    width: 96,
    height: 96,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 48,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  message: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.base,
    marginBottom: theme.spacing['2xl'],
  },
  actionsContainer: {
    width: '100%',
    gap: theme.spacing.md,
  },
  primaryButton: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  primaryButtonGradient: {
    paddingHorizontal: theme.spacing['2xl'],
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  secondaryButton: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  secondaryButtonText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.primary[600],
  },
});
