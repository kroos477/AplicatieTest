import React, { useState, useEffect } from 'react';
import { View, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { contractorService } from '@/src/services/contractorService';
import { Text } from '@/components/themed-text';

export default function AuctionsScreen() {
  const router = useRouter();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    status: 'active',
    category: 'all'
  });

  useEffect(() => {
    loadAuctions();
  }, [filters]);

  const loadAuctions = async () => {
    try {
      setLoading(true);
      const response = await contractorService.getAuctionBids(filters);
      setAuctions(response.data || []);
    } catch (error) {
      console.error('Error loading auctions:', error);
      Alert.alert('Error', 'Failed to load auctions');
    } finally {
      setLoading(false);
    }
  };

  const renderAuctionCard = (auction) => (
    <TouchableOpacity
      key={auction.id}
      style={styles.card}
      onPress={() => router.push(`/auctions/${auction.id}`)}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.projectTitle}>{auction.projectTitle}</Text>
        <Text style={[styles.status, styles[auction.status]]}>
          {auction.status.toUpperCase()}
        </Text>
      </View>

      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Budget:</Text>
          <Text style={styles.value}>{auction.budget} RON</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Deadline:</Text>
          <Text style={styles.value}>
            {new Date(auction.deadline).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.label}>Bids:</Text>
          <Text style={styles.value}>{auction.bidsCount}</Text>
        </View>
      </View>

      <View style={styles.tags}>
        {auction.requirements.map((req, index) => (
          <View key={index} style={styles.tag}>
            <Text style={styles.tagText}>{req}</Text>
          </View>
        ))}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Licitații Active</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => router.push('/auctions/create')}
        >
          <Text style={styles.createButtonText}>+ Crează Licitație</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <TouchableOpacity
          style={[
            styles.filterButton,
            filters.status === 'active' && styles.filterButtonActive
          ]}
          onPress={() => setFilters(prev => ({ ...prev, status: 'active' }))}
        >
          <Text style={[
            styles.filterButtonText,
            filters.status === 'active' && styles.filterButtonTextActive
          ]}>
            Active
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filters.status === 'closed' && styles.filterButtonActive
          ]}
          onPress={() => setFilters(prev => ({ ...prev, status: 'closed' }))}
        >
          <Text style={[
            styles.filterButtonText,
            filters.status === 'closed' && styles.filterButtonTextActive
          ]}>
            Închise
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.filterButton,
            filters.status === 'draft' && styles.filterButtonActive
          ]}
          onPress={() => setFilters(prev => ({ ...prev, status: 'draft' }))}
        >
          <Text style={[
            styles.filterButtonText,
            filters.status === 'draft' && styles.filterButtonTextActive
          ]}>
            Ciorne
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.auctionsList}>
        {loading ? (
          <Text style={styles.loadingText}>Se încarcă...</Text>
        ) : auctions.length === 0 ? (
          <Text style={styles.emptyText}>Nu există licitații</Text>
        ) : (
          auctions.map(renderAuctionCard)
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  createButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '500',
  },
  filters: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    marginRight: 8,
    backgroundColor: '#f5f5f5',
  },
  filterButtonActive: {
    backgroundColor: '#E3F2FD',
  },
  filterButtonText: {
    color: '#666',
  },
  filterButtonTextActive: {
    color: '#1976D2',
    fontWeight: '500',
  },
  auctionsList: {
    padding: 12,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  status: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '500',
  },
  active: {
    backgroundColor: '#E8F5E9',
    color: '#2E7D32',
  },
  closed: {
    backgroundColor: '#FFEBEE',
    color: '#C62828',
  },
  draft: {
    backgroundColor: '#E3F2FD',
    color: '#1565C0',
  },
  details: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  label: {
    color: '#666',
  },
  value: {
    fontWeight: '500',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    color: '#666',
    fontSize: 12,
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
});