import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { MaterialsList } from '@/src/types/materials';
import { theme } from '@/src/theme';

interface MaterialsOverviewProps {
  materials: MaterialsList;
  onOrderMaterials?: () => void;
  onViewDetails?: () => void;
}

export default function MaterialsOverview({
  materials,
  onOrderMaterials,
  onViewDetails
}: MaterialsOverviewProps) {
  const totalCost = materials.materials.reduce(
    (sum, item) => sum + item.estimatedPrice * item.quantity,
    0
  );

  const lowStockItems = materials.materials.filter(
    item => item.quantity < (item.minimumRequired || 0)
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Materiale și Stocuri</ThemedText>
        {onViewDetails && (
          <TouchableOpacity onPress={onViewDetails}>
            <ThemedText style={styles.viewAll}>Vezi tot</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {materials.materials.length}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Total Materiale</ThemedText>
          </View>

          <View style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {lowStockItems.length}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Stoc Insuficient</ThemedText>
          </View>

          <View style={styles.statCard}>
            <ThemedText style={styles.statValue}>
              {new Intl.NumberFormat('ro-RO', {
                style: 'currency',
                currency: 'RON',
                maximumFractionDigits: 0,
              }).format(totalCost)}
            </ThemedText>
            <ThemedText style={styles.statLabel}>Cost Total</ThemedText>
          </View>
        </View>
      </ScrollView>

      {lowStockItems.length > 0 && (
        <View style={styles.warningSection}>
          <ThemedText style={styles.warningTitle}>⚠️ Acțiune Necesară</ThemedText>
          <ThemedText style={styles.warningText}>
            {lowStockItems.length} materiale necesită comandă
          </ThemedText>
          {onOrderMaterials && (
            <TouchableOpacity 
              style={styles.orderButton}
              onPress={onOrderMaterials}
            >
              <ThemedText style={styles.orderButtonText}>
                Comandă Materiale
              </ThemedText>
            </TouchableOpacity>
          )}
        </View>
      )}

      {materials.recommendations?.length > 0 && (
        <View style={styles.recommendationsSection}>
          <ThemedText style={styles.recommendationsTitle}>
            💡 Recomandări
          </ThemedText>
          {materials.recommendations.map((recommendation, index) => (
            <ThemedText key={index} style={styles.recommendationText}>
              • {recommendation}
            </ThemedText>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  viewAll: {
    color: theme.colors.primary[600],
    fontSize: 14,
    fontWeight: '500',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    backgroundColor: theme.colors.gray[50],
    borderRadius: 12,
    padding: 16,
    minWidth: 120,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.gray[900],
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: theme.colors.gray[600],
  },
  warningSection: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  warningTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#B45309',
    marginBottom: 4,
  },
  warningText: {
    fontSize: 14,
    color: '#92400E',
    marginBottom: 12,
  },
  orderButton: {
    backgroundColor: '#D97706',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  orderButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  recommendationsSection: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
    paddingTop: 16,
  },
  recommendationsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  recommendationText: {
    fontSize: 14,
    color: theme.colors.gray[600],
    marginBottom: 4,
    lineHeight: 20,
  },
});