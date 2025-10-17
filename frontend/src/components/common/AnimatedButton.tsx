import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { InteractionUtils, HapticUtils } from '@/src/utils/animations';
import { theme } from '@/src/theme';

interface Props {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  icon?: string;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  haptic?: boolean;
}

export default function AnimatedButton({
  onPress,
  title,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  icon,
  loading = false,
  style,
  textStyle,
  haptic = true,
}: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  const handlePress = async () => {
    if (disabled || loading) return;

    // Haptic feedback
    if (haptic) {
      await HapticUtils.medium();
    }

    // Press animation
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        tension: 100,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 100,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    onPress();
  };

  const getGradientColors = () => {
    switch (variant) {
      case 'primary':
        return [theme.colors.primary[500], theme.colors.primary[600]];
      case 'secondary':
        return [theme.colors.secondary[500], theme.colors.secondary[600]];
      case 'danger':
        return [theme.colors.error, '#DC2626'];
      default:
        return [theme.colors.primary[500], theme.colors.primary[600]];
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingVertical: theme.spacing.sm,
          paddingHorizontal: theme.spacing.lg,
          fontSize: theme.typography.sizes.sm,
        };
      case 'large':
        return {
          paddingVertical: theme.spacing.xl,
          paddingHorizontal: theme.spacing['3xl'],
          fontSize: theme.typography.sizes.xl,
        };
      default:
        return {
          paddingVertical: theme.spacing.lg,
          paddingHorizontal: theme.spacing['2xl'],
          fontSize: theme.typography.sizes.base,
        };
    }
  };

  const sizeStyles = getSizeStyles();

  if (variant === 'outline') {
    return (
      <Animated.View
        style={[
          styles.buttonContainer,
          { transform: [{ scale: scaleAnim }] },
          style,
        ]}
      >
        <TouchableOpacity
          style={[
            styles.outlineButton,
            { paddingVertical: sizeStyles.paddingVertical, paddingHorizontal: sizeStyles.paddingHorizontal },
            disabled && styles.disabledButton,
          ]}
          onPress={handlePress}
          disabled={disabled || loading}
          activeOpacity={0.8}
        >
          {icon && <Text style={styles.icon}>{icon}</Text>}
          <Text
            style={[
              styles.outlineText,
              { fontSize: sizeStyles.fontSize },
              textStyle,
              disabled && styles.disabledText,
            ]}
          >
            {loading ? 'Se încarcă...' : title}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.buttonContainer,
        { transform: [{ scale: scaleAnim }] },
        style,
      ]}
    >
      <TouchableOpacity
        style={[
          styles.button,
          disabled && styles.disabledButton,
        ]}
        onPress={handlePress}
        disabled={disabled || loading}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={disabled ? [theme.colors.gray[300], theme.colors.gray[400]] : getGradientColors()}
          style={[
            styles.gradient,
            { paddingVertical: sizeStyles.paddingVertical, paddingHorizontal: sizeStyles.paddingHorizontal },
          ]}
        >
          {icon && <Text style={styles.icon}>{icon}</Text>}
          <Text
            style={[
              styles.text,
              { fontSize: sizeStyles.fontSize },
              textStyle,
              disabled && styles.disabledText,
            ]}
          >
            {loading ? 'Se încarcă...' : title}
          </Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  buttonContainer: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  button: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
  },
  gradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  icon: {
    fontSize: 20,
    marginRight: theme.spacing.sm,
  },
  outlineButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: theme.borderRadius.xl,
    borderWidth: 2,
    borderColor: theme.colors.primary[500],
    backgroundColor: theme.colors.background.primary,
  },
  outlineText: {
    fontWeight: '700',
    color: theme.colors.primary[600],
  },
  disabledButton: {
    opacity: 0.5,
  },
  disabledText: {
    color: theme.colors.gray[500],
  },
});