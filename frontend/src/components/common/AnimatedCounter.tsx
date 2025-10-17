import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated } from 'react-native';
import { theme } from '@/src/theme';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  style?: any;
  prefix?: string;
  suffix?: string;
  formatter?: (value: number) => string;
}

export default function AnimatedCounter({
  value,
  duration = 1000,
  style,
  prefix = '',
  suffix = '',
  formatter,
}: AnimatedCounterProps) {
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: value,
      duration,
      useNativeDriver: false,
    }).start();
  }, [value, duration]);

  const displayValue = animatedValue.interpolate({
    inputRange: [0, value],
    outputRange: [0, value],
  });

  const renderAnimatedText = () => {
    if (formatter) {
      return (
        <Text style={style}>
          {prefix}
          {formatter(value)}
          {suffix}
        </Text>
      );
    }

    return (
      <Text style={style}>
        {prefix}
        {Math.round(value).toLocaleString()}
        {suffix}
      </Text>
    );
  };

  return renderAnimatedText();
}

// Specialized counter components
export const BudgetCounter: React.FC<Omit<AnimatedCounterProps, 'formatter'>> = (props) => (
  <AnimatedCounter
    {...props}
    formatter={(val) => `€${(val / 1000).toFixed(0)}k`}
    style={[styles.budgetText, props.style]}
  />
);

export const AreaCounter: React.FC<Omit<AnimatedCounterProps, 'formatter' | 'suffix'>> = (props) => (
  <AnimatedCounter
    {...props}
    suffix="m²"
    style={[styles.areaText, props.style]}
  />
);

export const PercentageCounter: React.FC<Omit<AnimatedCounterProps, 'formatter' | 'suffix'>> = (props) => (
  <AnimatedCounter
    {...props}
    suffix="%"
    style={[styles.percentageText, props.style]}
  />
);

const styles = StyleSheet.create({
  budgetText: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.primary[600],
  },
  areaText: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  percentageText: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.secondary[600],
  },
});
