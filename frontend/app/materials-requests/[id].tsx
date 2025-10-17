import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

export default function RequestDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [request, setRequest] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadRequest();
  }, [id]);

  const loadRequest = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/api/materials-requests/${id}`);
      const data = await response.json();
      
      if (data.success) {
        setRequest(data.request);
      }
    } catch (error) {
      console.error('Error loading request:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptOffer = async () => {
    Alert.alert(
      'Acceptă Oferta',
      'Ești sigur că vrei să accept această ofertă?',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Acceptă',
          onPress: async () => {
            try {
              setActionLoading(true);
              const response = await fetch(
                `${process.env.EXPO_PUBLIC_API_URL}/api/materials-requests/${id}/accept`,
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ notes: '' }),
                }
              );

              const data = await response.json();

              if (data.success) {
                Alert.alert('✅ Succes!', data.message);
                loadRequest();
              } else {
                throw new Error(data.error);
              }
            } catch (error: any) {
              Alert.alert('Eroare', error.message);
            } finally {
              setActionLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleRejectOffer = async () => {
    try {
      setActionLoading(true);
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL}/api/materials-requests/${id}/reject`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: 'Nu specific' }),
        }
      );

      const data = await response.json();

      if (data.success) {
        Alert.alert('Ofertă Respinsă', data.message);
        loadRequest();
      } else {
        throw new Error(data.error);
      }
    } catch (error: any) {
      Alert.alert('Eroare', error.message);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
        </View>
      </SafeAreaView>
    );
  }

  if (!request) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Cerere negăsită</Text>
        </View>
      </SafeAreaView>
    );
  }

  const hasOffer = request.vindemIeftinOffer;
  const canAccept = request.status === 'quoted' && hasOffer;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Înapoi</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{request.requestNumber}</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={[styles.statusBanner, { backgroundColor: '#10B981' }]}>
          <Text style={styles.statusBannerText}>Status: {request.status}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Proiect</Text>
          <Text style={styles.projectTitle}>{request.projectId?.title || 'Proiect'}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📦 Materiale ({request.materials?.length})</Text>
          {request.materials?.map((material: any, index: number) => (
            <View key={index} style={styles.materialCard}>
              <Text style={styles.materialName}>{material.name}</Text>
              <Text style={styles.materialDetail}>
                {material.quantity} {material.unit}
              </Text>
            </View>
          ))}
        </View>

        {hasOffer && canAccept && (
          <View style={styles.offerActions}>
            <TouchableOpacity style={styles.rejectButton} onPress={handleRejectOffer}>
              <Text style={styles.rejectButtonText}>Respinge</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.acceptButton} onPress={handleAcceptOffer}>
              <Text style={styles.acceptButtonText}>Acceptă</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.text.secondary,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  backButton: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  headerTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  content: {
    flex: 1,
  },
  statusBanner: {
    padding: theme.spacing.lg,
    alignItems: 'center',
  },
  statusBannerText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  section: {
    backgroundColor: theme.colors.background.primary,
    padding: theme.spacing.xl,
    marginTop: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  projectTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  materialCard: {
    backgroundColor: theme.colors.background.secondary,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginBottom: theme.spacing.sm,
  },
  materialName: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  materialDetail: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  offerActions: {
    flexDirection: 'row',
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  rejectButton: {
    flex: 1,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    alignItems: 'center',
  },
  rejectButtonText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  acceptButton: {
    flex: 2,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.success[500],
    alignItems: 'center',
  },
  acceptButtonText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
});
