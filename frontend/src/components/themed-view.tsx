import React from 'react';
import { View, ViewProps } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface ThemedViewProps extends ViewProps {
  variant?: 'primary' | 'secondary' | 'card';
}

export function ThemedView({ style, variant = 'primary', ...props }: ThemedViewProps) {
  const theme = useTheme();

  const variantStyles = {
    primary: {
      backgroundColor: theme.colors.primary[50],
    },
    secondary: {
      backgroundColor: theme.colors.secondary[50],
    },
    card: {
      backgroundColor: theme.colors.primary[100],
      borderRadius: 12,
      padding: 16,
    },
  };

  return (
    <View 
      style={[variantStyles[variant], style]} 
      {...props} 
    />
  );
}