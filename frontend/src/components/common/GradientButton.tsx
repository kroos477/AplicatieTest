import React from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

interface GradientButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: string;
  rightIcon?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export default function GradientButton({
  title,
  onPress,
  variant = 'primary',
  size = 'medium',
  disabled = false,
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  style,
  textStyle,
}: GradientButtonProps) {
  const getVariantColors = () => {
    switch (variant) {
      case 'primary':
        return [theme.colors.primary[500], theme.colors.primary[600]];
      case 'secondary':
        return [theme.colors.secondary[500], theme.colors.secondary[600]];
      case 'success':
        return ['#22C55E', '#16A34A'];
      case 'warning':
        return ['#F59E0B', '#D97706'];
      case 'error':
        return ['#EF4444', '#DC2626'];
      default:
        return [theme.colors.primary[500], theme.colors.primary[600]];
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          paddingHorizontal: theme.spacing.lg,
          paddingVertical: theme.spacing.sm,
          borderRadius: theme.borderRadius.lg,
        };
      case 'large':
        return {
          paddingHorizontal: theme.spacing['2xl'],
          paddingVertical: theme.spacing.xl,
          borderRadius: theme.borderRadius.xl,
        };
      default: // medium
        return {
          paddingHorizontal: theme.spacing.xl,
          paddingVertical: theme.spacing.lg,
          borderRadius: theme.borderRadius.xl,
        };
    }
  };

  const getTextSize = () => {
    switch (size) {
      case 'small':
        return theme.typography.sizes.sm;
      case 'large':
        return theme.typography.sizes.lg;
      default:
        return theme.typography.sizes.base;
    }
  };

  const colors = getVariantColors();
  const sizeStyles = getSizeStyles();

  return (
    <TouchableOpacity
      onPress={disabled || loading ? undefined : onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[
        styles.button,
        sizeStyles,
        fullWidth && styles.fullWidth,
        disabled && styles.disabled,
        style,
      ]}
    >
      <LinearGradient
        colors={disabled ? [theme.colors.gray[300], theme.colors.gray[400]] : colors}
        style={[styles.gradient, sizeStyles]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <View style={styles.content}>
          {leftIcon && !loading && (
            <Text style={[styles.icon, { marginRight: theme.spacing.sm }]}>
              {leftIcon}
            </Text>
          )}

          {loading ? (
            <ActivityIndicator
              size="small"
              color={theme.colors.text.inverse}
            />
          ) : (
            <Text
              style={[
                styles.text,
                {
                  fontSize: getTextSize(),
                  color: theme.colors.text.inverse,
                },
                textStyle,
              ]}
            >
              {title}
            </Text>
          )}

          {rightIcon && !loading && (
            <Text style={[styles.icon, { marginLeft: theme.spacing.sm }]}>
              {rightIcon}
            </Text>
          )}
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  fullWidth: {
    width: '100%',
  },
  disabled: {
    opacity: 0.6,
  },
  gradient: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    textAlign: 'center',
  },
  icon: {
    fontSize: 18,
    color: theme.colors.text.inverse,
  },
});
