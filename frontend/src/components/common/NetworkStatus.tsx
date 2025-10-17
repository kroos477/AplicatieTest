import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useNetworkStatus } from '@/src/utils/network';
import { theme } from '@/src/theme';

interface NetworkStatusProps {
  style?: any;
  showDetails?: boolean;
}

export default function NetworkStatus({ style, showDetails = false }: NetworkStatusProps) {
  const { isOnline, isConnected, isInternetReachable, type } = useNetworkStatus();

  if (isOnline) {
    return null; // Don't show anything when online
  }

  const getStatusInfo = () => {
    if (!isConnected) {
      return {
        icon: '📵',
        title: 'Fără conexiune',
        subtitle: 'Verifică conexiunea la internet',
        gradient: ['#6B7280', '#4B5563'] as const,
      };
    }

    if (!isInternetReachable) {
      return {
        icon: '🌐',
        title: 'Fără internet',
        subtitle: 'Conectat la WiFi dar fără acces internet',
        gradient: ['#F59E0B', '#D97706'] as const,
      };
    }

    return {
      icon: '⚠️',
      title: 'Conexiune limitată',
      subtitle: `${type || 'Unknown'} network`,
      gradient: ['#EF4444', '#DC2626'] as const,
    };
  };

  const statusInfo = getStatusInfo();

  return (
    <Animated.View
      style={[
        styles.container,
        style,
      ]}
      entering={Animated.spring}
      exiting={Animated.fadeOut}
    >
      <LinearGradient
        colors={statusInfo.gradient}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <View style={styles.content}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>{statusInfo.icon}</Text>
          </View>

          <View style={styles.textContainer}>
            <Text style={styles.title}>{statusInfo.title}</Text>
            {showDetails && (
              <Text style={styles.subtitle}>{statusInfo.subtitle}</Text>
            )}
          </View>

          <TouchableOpacity style={styles.retryButton}>
            <Text style={styles.retryText}>Reîncearcă</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: theme.spacing.xl,
    marginVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  gradient: {
    padding: theme.spacing.lg,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  icon: {
    fontSize: 20,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
  },
  retryButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
  },
  retryText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.inverse,
  },
});
