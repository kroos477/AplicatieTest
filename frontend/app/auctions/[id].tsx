import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { contractorService } from '@/src/services/contractorService';
import { Text } from '@/components/themed-text';

export default function AuctionDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [auction, setAuction] = useState(null);
  const [bids, setBids] = useState([]);

  useEffect(() => {
    loadAuctionDetails();
  }, [id]);

  const loadAuctionDetails = async () => {
    try {
      setLoading(true);
      const [auctionResponse, bidsResponse] = await Promise.all([
        contractorService.getAuctionDetails(id as string),
        contractorService.getAuctionBids(id as string)
      ]);

      setAuction(auctionResponse.data);
      setBids(bidsResponse.data || []);
    } catch (error) {
      console.error('Error loading auction details:', error);
      Alert.alert('Error', 'Failed to load auction details');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitBid = () => {
    router.push(`/contractor/submit-bid?projectId=${id}`);
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Se încarcă...</Text>
      </View>
    );
  }

  if (!auction) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Licitația nu a fost găsită</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{auction.projectTitle}</Text>
          <Text style={[styles.status, styles[auction.status]]}>
            {auction.status.toUpperCase()}
          </Text>
        </View>
        
        <TouchableOpacity
          style={[
            styles.submitBidButton,
            auction.status !== 'active' && styles.submitBidButtonDisabled
          ]}
          onPress={handleSubmitBid}
          disabled={auction.status !== 'active'}
        >
          <Text style={styles.submitBidButtonText}>
            Depune Ofertă
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Detalii Proiect</Text>
        <Text style={styles.description}>{auction.description}</Text>
        
        <View style={styles.detailsGrid}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Buget</Text>
            <Text style={styles.detailValue}>
              {auction.budget.min} - {auction.budget.max} {auction.budget.currency}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Termen Limită</Text>
            <Text style={styles.detailValue}>
              {new Date(auction.deadline).toLocaleDateString()}
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Tip Construcție</Text>
            <Text style={styles.detailValue}>{auction.scope.type}</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Suprafață</Text>
            <Text style={styles.detailValue}>{auction.scope.size} m²</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Locație</Text>
            <Text style={styles.detailValue}>{auction.scope.location}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cerințe</Text>
        <View style={styles.requirementsList}>
          {auction.requirements.map((requirement, index) => (
            <View key={index} style={styles.requirementItem}>
              <Text style={styles.bulletPoint}>•</Text>
              <Text style={styles.requirementText}>{requirement}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Oferte Primite ({bids.length})</Text>
        {bids.length === 0 ? (
          <Text style={styles.emptyText}>Nu există oferte depuse încă</Text>
        ) : (
          bids.map((bid, index) => (
            <View key={index} style={styles.bidCard}>
              <View style={styles.bidHeader}>
                <Text style={styles.bidderName}>{bid.contractorName}</Text>
                <Text style={styles.bidAmount}>{bid.amount} RON</Text>
              </View>

              <View style={styles.bidDetailRow}>
                <Text style={styles.bidDetailLabel}>Perioadă:</Text>
                <Text style={styles.bidDetailValue}>
                  {new Date(bid.timeline.start).toLocaleDateString()} - 
                  {new Date(bid.timeline.end).toLocaleDateString()}
                </Text>
              </View>

              <View style={styles.bidDetailRow}>
                <Text style={styles.bidDetailLabel}>Echipă:</Text>
                <Text style={styles.bidDetailValue}>
                  {bid.team.length} membri
                </Text>
              </View>

              {bid.methodology && (
                <Text style={styles.bidMethodology}>
                  {bid.methodology}
                </Text>
              )}

              <TouchableOpacity 
                style={styles.viewBidButton}
                onPress={() => router.push(`/auctions/${id}/bids/${bid.id}`)}
              >
                <Text style={styles.viewBidButtonText}>
                  Vezi Detalii Ofertă
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  titleContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  status: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '600',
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
  submitBidButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitBidButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitBidButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    margin: 20,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#444',
    marginBottom: 20,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  detailItem: {
    width: '50%',
    padding: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  requirementsList: {
    marginTop: 8,
  },
  requirementItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  bulletPoint: {
    fontSize: 18,
    marginRight: 8,
    color: '#007AFF',
  },
  requirementText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  bidCard: {
    padding: 16,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 8,
    marginBottom: 12,
  },
  bidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bidderName: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  bidAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  bidDetailRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  bidDetailLabel: {
    width: 80,
    fontSize: 14,
    color: '#666',
  },
  bidDetailValue: {
    flex: 1,
    fontSize: 14,
  },
  bidMethodology: {
    fontSize: 14,
    color: '#444',
    marginTop: 8,
    marginBottom: 12,
  },
  viewBidButton: {
    backgroundColor: '#E3F2FD',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  viewBidButtonText: {
    color: '#1976D2',
    fontWeight: '500',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#C62828',
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
});