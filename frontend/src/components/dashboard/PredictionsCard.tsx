import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';
import { ThemedText } from '@/components/themed-text';

interface PredictionsCardProps {
  delayPrediction?: {
    hasDelay: boolean;
    probability: number;
    estimatedDays?: number;
  };
  materialsStatus?: {
    totalMaterials: number;
    materialsInStock: number;
    materialsOrdered: number;
    pendingDeliveries: number;
  };
  documentStatus?: {
    totalDocuments: number;
    pendingSignatures: number;
    expiringPermits: number;
  };
  onViewDetails?: () => void;
}

export default function PredictionsCard({
  delayPrediction,
  materialsStatus,
  documentStatus,
  onViewDetails
}: PredictionsCardProps) {
  const renderDelayWarning = () => {
    if (!delayPrediction?.hasDelay) return null;
    
    return (
      <View style={styles.warningCard}>
        <View style={styles.warningHeader}>
          <Text style={styles.warningIcon}>⚠️</Text>
          <ThemedText style={styles.warningTitle}>Risc de Întârziere</ThemedText>
        </View>
        <ThemedText style={styles.warningText}>
          Probabilitate: {Math.round(delayPrediction.probability * 100)}%
          {delayPrediction.estimatedDays && 
            ` • Estimare: ${delayPrediction.estimatedDays} zile`}
        </ThemedText>
      </View>
    );
  };

  const renderMaterialsStatus = () => {
    if (!materialsStatus) return null;

    return (
      <View style={styles.statusCard}>
        <ThemedText style={styles.statusTitle}>🏗️ Stare Materiale</ThemedText>
        <View style={styles.statusGrid}>
          <View style={styles.statusItem}>
            <ThemedText style={styles.statusValue}>{materialsStatus.materialsInStock}</ThemedText>
            <ThemedText style={styles.statusLabel}>În Stoc</ThemedText>
          </View>
          <View style={styles.statusItem}>
            <ThemedText style={styles.statusValue}>{materialsStatus.pendingDeliveries}</ThemedText>
            <ThemedText style={styles.statusLabel}>Livrări</ThemedText>
          </View>
        </View>
      </View>
    );
  };

  const renderDocumentStatus = () => {
    if (!documentStatus) return null;

    const hasUrgentDocuments = documentStatus.pendingSignatures > 0 || documentStatus.expiringPermits > 0;

    return (
      <View style={[styles.statusCard, hasUrgentDocuments && styles.urgentCard]}>
        <ThemedText style={styles.statusTitle}>📄 Documente</ThemedText>
        <View style={styles.statusGrid}>
          {documentStatus.pendingSignatures > 0 && (
            <View style={styles.statusItem}>
              <ThemedText style={[styles.statusValue, styles.urgentText]}>
                {documentStatus.pendingSignatures}
              </ThemedText>
              <ThemedText style={styles.statusLabel}>Necesită Semnătură</ThemedText>
            </View>
          )}
          {documentStatus.expiringPermits > 0 && (
            <View style={styles.statusItem}>
              <ThemedText style={[styles.statusValue, styles.urgentText]}>
                {documentStatus.expiringPermits}
              </ThemedText>
              <ThemedText style={styles.statusLabel}>Autorizații Expiră</ThemedText>
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderDelayWarning()}
      {renderMaterialsStatus()}
      {renderDocumentStatus()}
      {onViewDetails && (
        <TouchableOpacity onPress={onViewDetails} style={styles.viewDetailsButton}>
          <ThemedText style={styles.viewDetailsText}>Vezi toate detaliile</ThemedText>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
  },
  warningCard: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F59E0B',
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  warningIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B45309',
  },
  warningText: {
    fontSize: 14,
    color: '#92400E',
  },
  statusCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  urgentCard: {
    borderWidth: 1,
    borderColor: '#EF4444',
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  statusGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statusItem: {
    alignItems: 'center',
  },
  statusValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  statusLabel: {
    fontSize: 12,
    color: '#6B7280',
  },
  urgentText: {
    color: '#EF4444',
  },
  viewDetailsButton: {
    backgroundColor: '#F3F4F6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  viewDetailsText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
});