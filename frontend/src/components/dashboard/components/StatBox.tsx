import React from 'react';
import { View, StyleSheet } from 'react-native';
import MaterialIcon from '@expo/vector-icons/MaterialIcons';
import { ThemedText } from '../../themed-text';
import { useTheme } from '../../../hooks/useTheme';

type MaterialIconName = 
  | 'trending-up' 
  | 'trending-down' 
  | 'paid' 
  | 'build' 
  | 'schedule' 
  | 'assignment'
  | 'construction'
  | 'account-balance'
  | 'check-circle'
  | 'description'
  | 'edit'
  | 'gavel';

interface StatBoxProps {
  title: string;
  value: string | number;
  icon?: MaterialIconName;
  trend?: 'up' | 'down';
  size?: 'small' | 'medium' | 'large';
  status?: 'normal' | 'warning' | 'error';
}

export const StatBox: React.FC<StatBoxProps> = ({ 
  title, 
  value, 
  icon, 
  trend,
  size = 'medium',
  status = 'normal'
}) => {
  const theme = useTheme();
  
  const getIconSize = () => {
    switch (size) {
      case 'small': return 20;
      case 'large': return 28;
      default: return 24;
    }
  };
  
  const getStatusColor = () => {
    switch (status) {
      case 'warning': return theme.colors.warning[500];
      case 'error': return theme.colors.error[500];
      default: return theme.colors.primary[500];
    }
  };

  return (
    <View style={[
      styles.container, 
      { backgroundColor: '#FFFFFF' },
      size === 'small' && styles.containerSmall
    ]}>
      {icon && (
        <View style={[
          styles.iconContainer,
          { backgroundColor: `${getStatusColor()}10` }
        ]}>
          <MaterialIcon 
            name={icon} 
            size={getIconSize()} 
            color={getStatusColor()} 
          />
        </View>
      )}
      <View style={styles.textContainer}>
        <ThemedText style={[
          styles.value,
          size === 'small' && styles.valueSmall
        ]}>{value}</ThemedText>
        <ThemedText style={[
          styles.title,
          size === 'small' && styles.titleSmall
        ]}>{title}</ThemedText>
        {trend && (
          <View style={styles.trendContainer}>
            <MaterialIcon 
              name={trend === 'up' ? 'trending-up' : 'trending-down'} 
              size={16} 
              color={trend === 'up' ? theme.colors.success[500] : theme.colors.error[500]} 
            />
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  containerSmall: {
    padding: 12,
  },
  iconContainer: {
    marginRight: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
  },
  value: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  valueSmall: {
    fontSize: 18,
  },
  title: {
    fontSize: 14,
    opacity: 0.7,
  },
  titleSmall: {
    fontSize: 12,
  },
  trendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
});