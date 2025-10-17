import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ThemedText } from '../themed-text';
import Icon from '@expo/vector-icons/MaterialIcons';
import { theme } from '@/src/theme';

interface StatBoxProps {
  title: string;
  value: string | number;
  icon: keyof typeof Icon.glyphMap;
  trend?: 'up' | 'down' | 'neutral';
  status?: 'normal' | 'warning' | 'error';
  size?: 'normal' | 'small';
}

export function StatBox({ 
  title, 
  value, 
  icon, 
  trend = 'neutral',
  status = 'normal',
  size = 'normal'
}: StatBoxProps) {
  return (
    <View style={[
      styles.container,
      size === 'small' && styles.containerSmall,
      status === 'warning' && styles.containerWarning,
      status === 'error' && styles.containerError,
    ]}>
      <View style={styles.header}>
        <ThemedText style={[
          styles.title,
          size === 'small' && styles.titleSmall
        ]}>
          {title}
        </ThemedText>
        <Icon 
          name={icon} 
          size={size === 'small' ? 20 : 24} 
          color={status === 'warning' ? theme.colors.warning[500] : 
                 status === 'error' ? theme.colors.error[500] :
                 theme.colors.primary[500]} 
        />
      </View>
      <View style={styles.content}>
        <ThemedText style={[
          styles.value,
          size === 'small' && styles.valueSmall
        ]}>
          {value}
        </ThemedText>
        {trend !== 'neutral' && (
          <Icon 
            name={trend === 'up' ? 'trending-up' : 'trending-down'} 
            size={size === 'small' ? 16 : 20} 
            color={trend === 'up' ? theme.colors.success[500] : theme.colors.error[500]} 
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    backgroundColor: theme.colors.primary[50],
    marginHorizontal: 4,
  },
  containerSmall: {
    padding: 12,
  },
  containerWarning: {
    backgroundColor: theme.colors.warning[50],
  },
  containerError: {
    backgroundColor: theme.colors.error[50],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 14,
    color: theme.colors.secondary[600],
    fontWeight: '500',
  },
  titleSmall: {
    fontSize: 12,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary[900],
  },
  valueSmall: {
    fontSize: 18,
  },
});