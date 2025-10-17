import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '../../themed-text';
import { useTheme } from '../../../hooks/useTheme';

interface CircularProgressProps {
  value: number;
  total: number;
  size?: number;
  strokeWidth?: number;
  title?: string;
}

export const CircularProgress: React.FC<CircularProgressProps> = ({
  value,
  total,
  size = 100,
  strokeWidth = 10,
  title,
}) => {
  const theme = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = total > 0 ? (value / total) * 100 : 0;
  const progressValue = Math.min(Math.max(progress, 0), 100);
  const strokeDashoffset = circumference - (progressValue / 100) * circumference;

  return (
    <View style={styles.container}>
      <View style={[styles.progressContainer, { width: size, height: size }]}>
        <View
          style={[
            styles.background,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: theme.colors.primary[100],
            },
          ]}
        />
        <View
          style={[
            styles.progress,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderWidth: strokeWidth,
              borderColor: theme.colors.primary[500],
              transform: [{ rotate: '-90deg' }],
              borderTopColor: 'transparent',
              borderRightColor: 'transparent',
              borderBottomColor: 'transparent',
              opacity: progressValue / 100,
            },
          ]}
        />
        <View style={styles.valueContainer}>
          <ThemedText style={styles.valueText}>{`${Math.round(progressValue)}%`}</ThemedText>
          {title && <ThemedText style={styles.label}>{title}</ThemedText>}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    position: 'relative',
  },
  background: {
    position: 'absolute',
  },
  progress: {
    position: 'absolute',
  },
  valueContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  valueText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
  },
});