import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

export default function MaterialsRequestsScreen() {
  const router = useRouter();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all'); // all, pending, quoted, accepted

  useEffect(() => {
    loadRequests();
  }, [filter]);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const userId = 'USER_ID'; // TODO: Get from auth context
      
      const url = filter === 'all' 
        ? `${process.env.EXPO_PUBLIC_API_URL}/api/materials-requests/user/${userId}`
        : `${process.env.EXPO_PUBLIC_API_URL}/api/materials-requests/user/${userId}?status=${filter}`;
      
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.success) {
        setRequests(data.requests);
      }
    } catch (error) {
      console.error('Error loading requests:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRequests();
  };

  const getStatusInfo = (status: string) => {
    const statusMap: any = {
      pending: { label: 'În așteptare', color: theme.colors.warning[500], icon: '⏳' },
      reviewing: { label: 'În revizie', color: theme.colors.secondary[500], icon: '👀' },
      quoted: { label: 'Ofertă primită', color: theme.colors.success[500], icon: '📋' },
      accepted: { label: 'Acceptată', color: theme.colors.primary[500], icon: '✅' },
      rejected: { label: 'Respinsă', color: theme.colors.gray[500], icon: '❌' },
      completed: { label: 'Finalizată', color: '#22C55E', icon: '🎉' },
    };
    return statusMap[status] || statusMap.pending;
  };

  const renderRequest = ({ item }: { item: any }) => {
    const statusInfo = getStatusInfo(item.status);
    const hasOffer = item.status === 'quoted' && item.vindemIeftinOffer;

    return (
      <TouchableOpacity
        style={styles.requestCard}
        onPress={() => router.push(`/materials-requests/${item._id}` as any)}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <View style={styles.headerLeft}>
            <Text style={styles.requestNumber}>{item.requestNumber}</Text>
            <Text style={styles.projectName}>{item.projectId?.title || 'Proiect'}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.color }]}>
            <Text style={styles.statusIcon}>{statusInfo.icon}</Text>
            <Text style={styles.statusLabel}>{statusInfo.label}</Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>📦 Materiale:</Text>
            <Text style={styles.infoValue}>{item.materials?.length || 0} articole</Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>💰 Estimare:</Text>
            <Text style={styles.infoValue}>€{item.totalEstimatedCost?.toLocaleString() || 0}</Text>
          </View>

          {hasOffer && (
            <View style={styles.offerBanner}>
              <Text style={styles.offerIcon}>🎁</Text>
              <Text style={styles.offerText}>
                Ofertă disponibilă: €{item.vindemIeftinOffer.total?.toLocaleString()}
              </Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>📅 Creat:</Text>
            <Text style={styles.infoValue}>
              {new Date(item.createdAt).toLocaleDateString('ro-RO')}
            </Text>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <Text style={styles.viewDetails}>Vezi detalii →</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📦</Text>
      <Text style={styles.emptyTitle}>Nicio cerere încă</Text>
      <Text style={styles.emptyText}>
        Cererile tale de materiale vor apărea aici
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Înapoi</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cereri Materiale</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Filters */}
      <View style={styles.filters}>
        {['all', 'pending', 'quoted', 'accepted'].map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f === 'all' ? 'Toate' : f === 'pending' ? 'În așteptare' : f === 'quoted' ? 'Cu oferte' : 'Acceptate'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* List */}
      {loading && !refreshing ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
        </View>
      ) : (
        <FlatList
          data={requests}
          renderItem={renderRequest}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={renderEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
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
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  filters: {
    flexDirection: 'row',
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.background.primary,
  },
  filterBtn: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.gray[100],
  },
  filterBtnActive: {
    backgroundColor: theme.colors.primary[500],
  },
  filterText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  filterTextActive: {
    color: theme.colors.text.inverse,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  requestCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    ...theme.shadows.md,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: theme.spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  headerLeft: {
    flex: 1,
  },
  requestNumber: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  projectName: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
    gap: theme.spacing.xs,
  },
  statusIcon: {
    fontSize: 14,
  },
  statusLabel: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  cardBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  infoValue: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  offerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.success[50],
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    marginVertical: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  offerIcon: {
    fontSize: 20,
  },
  offerText: {
    flex: 1,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
    color: theme.colors.success[700],
  },
  cardFooter: {
    padding: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
    alignItems: 'center',
  },
  viewDetails: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.primary[600],
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing['4xl'],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
});
