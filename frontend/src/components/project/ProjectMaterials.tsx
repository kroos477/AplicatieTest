import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';
import GradientButton from '@/src/components/common/GradientButton';
import { BudgetCounter } from '@/src/components/common/AnimatedCounter';
import { haptics } from '@/src/utils/haptics';

interface Props {
  project: any;
}

export default function ProjectMaterials({ project }: Props) {
  const [materials, setMaterials] = useState([
    { id: '1', name: 'Beton C25/30', quantity: '85 mc', supplier: 'Holcim', price: 340, status: 'ordered' },
    { id: '2', name: 'BCA 600x250x200', quantity: '8,500 buc', supplier: 'Celco', price: 12750, status: 'ordered' },
    { id: '3', name: 'Țiglă metalică', quantity: '140 m²', supplier: 'Bilka', price: 5600, status: 'pending' },
    { id: '4', name: 'Ferestre PVC', quantity: '18 buc', supplier: 'Salamander', price: 14400, status: 'pending' },
  ]);

  const totalCost = materials.reduce((sum, item) => sum + item.price, 0);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ordered': return theme.colors.primary[500];
      case 'delivered': return theme.colors.success;
      case 'pending': return theme.colors.warning;
      default: return theme.colors.gray[500];
    }
  };

  const handleVindemIeftin = async () => {
    try {
      await haptics.medium();

      Alert.alert(
        'Vindem-Ieftin.ro',
        'Vrei să primești o ofertă pentru aceste materiale în 5 minute?',
        [
          { text: 'Anulează', style: 'cancel' },
          {
            text: 'Trimite Cerere',
            onPress: async () => {
              try {
                // TODO: Implement actual Vindem-Ieftin API call
                console.log('📤 Trimitere cerere către Vindem-Ieftin:', materials);

                // Simulate API call
                await new Promise(resolve => setTimeout(resolve, 2000));

                Alert.alert(
                  '✅ Cerere Trimisă!',
                  'Vei primi oferta în 5 minute pe email și în aplicație.',
                  [{ text: 'OK' }]
                );
              } catch (error) {
                Alert.alert('Eroare', 'Nu s-a putut trimite cererea');
              }
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Eroare', 'Nu s-a putut procesa cererea');
    }
  };

  const renderMaterial = ({ item }: { item: any }) => (
    <View style={styles.materialCard}>
      <View style={styles.materialHeader}>
        <Text style={styles.materialName}>{item.name}</Text>
        <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
      </View>
      
      <View style={styles.materialDetails}>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Cantitate:</Text>
          <Text style={styles.detailValue}>{item.quantity}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Furnizor:</Text>
          <Text style={styles.detailValue}>{item.supplier}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Preț:</Text>
          <Text style={styles.detailPrice}>€{item.price.toLocaleString()}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Listă Materiale</Text>
          <Text style={styles.subtitle}>{materials.length} articole</Text>
        </View>
        <GradientButton
          title="Vindem-Ieftin"
          onPress={handleVindemIeftin}
          variant="success"
          leftIcon="💰"
          size="medium"
        />
      </View>

      {/* Budget Summary */}
      <View style={styles.summaryCard}>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Materiale:</Text>
          <BudgetCounter value={totalCost} style={styles.summaryValue} />
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Comision (6%):</Text>
          <BudgetCounter value={totalCost * 0.06} style={styles.summaryValue} />
        </View>
        <View style={[styles.summaryRow, styles.summaryTotal]}>
          <Text style={styles.totalLabel}>TOTAL:</Text>
          <BudgetCounter value={totalCost * 1.06} style={styles.totalValue} />
        </View>
      </View>

      {/* Materials List */}
      <FlatList
        data={materials}
        renderItem={renderMaterial}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  vindemButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
  },
  buttonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
  },
  summaryCard: {
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  summaryLabel: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  summaryTotal: {
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.primary[300],
    marginBottom: 0,
  },
  totalLabel: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.primary[700],
    fontWeight: '700',
  },
  totalValue: {
    fontSize: theme.typography.sizes.lg,
    color: theme.colors.primary[700],
    fontWeight: '700',
  },
  list: {
    gap: theme.spacing.md,
  },
  materialCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  materialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  materialName: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '600',
    color: theme.colors.text.primary,
    flex: 1,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  materialDetails: {
    gap: theme.spacing.sm,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  detailValue: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    fontWeight: '500',
  },
  detailPrice: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary[600],
    fontWeight: '700',
  },
});
