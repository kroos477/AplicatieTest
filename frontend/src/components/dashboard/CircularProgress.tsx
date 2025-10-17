import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { ThemedText } from '../themed-text';
import { theme } from '@/src/theme';

interface CircularProgressProps {
  value: number;
  total: number;
  size?: number;
  title?: string;
}

export function CircularProgress({
  value,
  total,
  size = 80,
  title,
}: CircularProgressProps) {
  const percentage = total > 0 ? (value / total) * 100 : 0;
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (circumference * percentage) / 100;

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <Svg width={size} height={size}>
          {/* Background circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.colors.primary[100]}
            strokeWidth={4}
            fill="none"
          />
          {/* Progress circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={theme.colors.primary[500]}
            strokeWidth={4}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            fill="none"
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View style={styles.valueContainer}>
          <ThemedText style={styles.value}>
            {Math.round(percentage)}%
          </ThemedText>
        </View>
      </View>
      {title && (
        <ThemedText style={styles.title}>
          {title}
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  progressContainer: {
    position: 'relative',
  },
  valueContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  value: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.primary[700],
  },
  title: {
    marginTop: 8,
    fontSize: 12,
    color: theme.colors.secondary[600],
    textAlign: 'center',
  },
});