import React from 'react';
import { Text, TextProps } from 'react-native';
import { useTheme } from '../../hooks/useTheme';

interface ThemedTextProps extends TextProps {
  variant?: 'primary' | 'secondary' | 'heading' | 'body';
}

export function ThemedText({ style, variant = 'body', ...props }: ThemedTextProps) {
  const theme = useTheme();

  const variantStyles = {
    primary: {
      color: theme.colors.primary[500],
      fontWeight: '600',
    },
    secondary: {
      color: theme.colors.secondary[500],
    },
    heading: {
      color: theme.colors.primary[900],
      fontWeight: 'bold',
      fontSize: 20,
    },
    body: {
      color: theme.colors.secondary[700],
    },
  };

  return (
    <Text 
      style={[variantStyles[variant], style]} 
      {...props} 
    />
  );
}