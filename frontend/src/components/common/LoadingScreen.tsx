import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

interface Props {
  message?: string;
  fullScreen?: boolean;
}

export default function LoadingScreen({ message = 'Se încarcă...', fullScreen = true }: Props) {
  const containerStyle = fullScreen ? styles.fullScreenContainer : styles.inlineContainer;

  return (
    <View style={containerStyle}>
      <View style={styles.content}>
        <View style={styles.loaderContainer}>
          <LinearGradient
            colors={[theme.colors.primary[400], theme.colors.primary[600]]}
            style={styles.loaderGradient}
          >
            <ActivityIndicator size="large" color={theme.colors.text.inverse} />
          </LinearGradient>
        </View>
        
        <Text style={styles.message}>{message}</Text>
        
        <View style={styles.dotsContainer}>
          <View style={[styles.dot, styles.dot1]} />
          <View style={[styles.dot, styles.dot2]} />
          <View style={[styles.dot, styles.dot3]} />
        </View>
      </View>
    </View>
  );
}

// Skeleton loading component for lists
export function SkeletonLoader({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.skeletonContainer}>
      {Array.from({ length: count }).map((_, index) => (
        <View key={index} style={styles.skeletonItem}>
          <View style={styles.skeletonAvatar} />
          <View style={styles.skeletonContent}>
            <View style={[styles.skeletonLine, { width: '80%' }]} />
            <View style={[styles.skeletonLine, { width: '60%' }]} />
          </View>
        </View>
      ))}
    </View>
  );
}

// Mini inline loader
export function InlineLoader({ size = 'small' }: { size?: 'small' | 'medium' | 'large' }) {
  const spinnerSize = size === 'small' ? 20 : size === 'medium' ? 32 : 44;
  
  return (
    <View style={styles.inlineLoader}>
      <ActivityIndicator size={spinnerSize as any} color={theme.colors.primary[500]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fullScreenContainer: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inlineContainer: {
    padding: theme.spacing['3xl'],
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
  },
  loaderContainer: {
    marginBottom: theme.spacing.xl,
    borderRadius: theme.borderRadius.full,
    ...theme.shadows.lg,
  },
  loaderGradient: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.md,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.primary[500],
  },
  dot1: {
    opacity: 0.8,
  },
  dot2: {
    opacity: 0.6,
  },
  dot3: {
    opacity: 0.4,
  },
  
  // Skeleton styles
  skeletonContainer: {
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  skeletonItem: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  skeletonAvatar: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray[200],
    marginRight: theme.spacing.md,
  },
  skeletonContent: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  skeletonLine: {
    height: 16,
    backgroundColor: theme.colors.gray[200],
    borderRadius: theme.borderRadius.sm,
  },
  
  // Inline loader
  inlineLoader: {
    padding: theme.spacing.md,
    alignItems: 'center',
  },
});
