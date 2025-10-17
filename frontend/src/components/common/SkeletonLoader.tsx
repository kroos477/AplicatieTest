import React from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

const { width } = Dimensions.get('window');

interface SkeletonLoaderProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: any;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  width: propWidth,
  height = 20,
  borderRadius = theme.borderRadius.md,
  style,
}) => {
  const shimmerAnim = new Animated.Value(0);

  React.useEffect(() => {
    const shimmerAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    );
    shimmerAnimation.start();

    return () => shimmerAnimation.stop();
  }, []);

  const skeletonWidth = typeof propWidth === 'number' ? propWidth : width;

  const shimmerStyle = {
    opacity: shimmerAnim.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 0.7],
    }),
  };

  return (
    <View
      style={[
        styles.container,
        {
          width: skeletonWidth,
          height,
          borderRadius,
        },
        style,
      ]}
    >
      <Animated.View style={[styles.shimmer, shimmerStyle]}>
        <LinearGradient
          colors={['#E5E7EB', '#F3F4F6', '#E5E7EB']}
          style={styles.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        />
      </Animated.View>
    </View>
  );
};

// Predefined skeleton components
export const SkeletonText: React.FC<{ lines?: number; style?: any }> = ({
  lines = 1,
  style,
}) => (
  <View style={[styles.textContainer, style]}>
    {Array.from({ length: lines }).map((_, index) => (
      <SkeletonLoader
        key={index}
        width={index === lines - 1 ? '60%' : '100%'}
        height={16}
        style={{ marginBottom: index < lines - 1 ? 8 : 0 }}
      />
    ))}
  </View>
);

export const SkeletonCard: React.FC<{ style?: any }> = ({ style }) => (
  <View style={[styles.card, style]}>
    <View style={styles.cardHeader}>
      <SkeletonLoader width={60} height={60} borderRadius={30} />
      <View style={styles.cardContent}>
        <SkeletonText lines={2} />
      </View>
    </View>
    <View style={styles.cardActions}>
      <SkeletonLoader width={80} height={32} borderRadius={16} />
      <SkeletonLoader width={100} height={32} borderRadius={16} />
    </View>
  </View>
);

export const SkeletonList: React.FC<{ items?: number; style?: any }> = ({
  items = 3,
  style,
}) => (
  <View style={[styles.list, style]}>
    {Array.from({ length: items }).map((_, index) => (
      <SkeletonCard key={index} style={{ marginBottom: theme.spacing.md }} />
    ))}
  </View>
);

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#E5E7EB',
    overflow: 'hidden',
  },
  shimmer: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  textContainer: {
    paddingVertical: theme.spacing.xs,
  },
  card: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  cardContent: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  cardActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: theme.spacing.md,
  },
  list: {
    paddingHorizontal: theme.spacing.xl,
  },
});

export default SkeletonLoader;
