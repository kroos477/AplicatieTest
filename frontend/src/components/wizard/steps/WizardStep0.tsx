import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

const { width } = Dimensions.get('window');

interface Props {
  onNext: (data: any) => void;
  initialData?: any;
}

// 🔧 FIX: ID-urile TREBUIE să corespundă cu enum-ul din backend!
// Backend enum: ['casa', 'gard', 'extensie', 'renovare', 'altele']
const projectTypes = [
  {
    id: 'casa',  // ⬅️ SCHIMBAT de la 'house' la 'casa'
    title: 'Casă Nouă',
    subtitle: 'Construcție de la zero',
    icon: '🏠',
    gradient: [theme.colors.primary[500], theme.colors.primary[600]],
  },
  {
    id: 'renovare',  // ⬅️ SCHIMBAT de la 'renovation' la 'renovare'
    title: 'Renovare',
    subtitle: 'Modernizare existentă',
    icon: '🔨',
    gradient: [theme.colors.secondary[500], theme.colors.secondary[600]],
  },
  {
    id: 'extensie',  // ⬅️ SCHIMBAT de la 'extension' la 'extensie'
    title: 'Extindere',
    subtitle: 'Mărire suprafață',
    icon: '📐',
    gradient: [theme.colors.accent[500], theme.colors.accent[600]],
  },
  {
    id: 'gard',  // ⬅️ NOU - adăugat pentru gard
    title: 'Gard',
    subtitle: 'Împrejmuire teren',
    icon: '🚧',
    gradient: ['#F59E0B', '#D97706'],
  },
  {
    id: 'altele',  // ⬅️ SCHIMBAT de la 'apartment' la 'altele'
    title: 'Altele',
    subtitle: 'Alte tipuri de proiecte',
    icon: '🏢',
    gradient: ['#8B5CF6', '#7C3AED'],
  },
];

export default function WizardStep0({ onNext, initialData }: Props) {
  const [selectedType, setSelectedType] = useState(initialData?.projectType || '');

  const handleNext = () => {
    if (!selectedType) return;
    
    // 🔧 FIX: Trimitem direct type (nu projectType)
    onNext({ 
      type: selectedType  // ⬅️ 'casa', 'renovare', etc.
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Ce tip de proiect ai?</Text>
          <Text style={styles.subtitle}>
            Alege categoria care descrie cel mai bine proiectul tău
          </Text>
        </View>

        {/* Project Types Grid */}
        <View style={styles.grid}>
          {projectTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.typeCard,
                selectedType === type.id && styles.typeCardSelected,
              ]}
              onPress={() => setSelectedType(type.id)}
              activeOpacity={0.9}
            >
              {selectedType === type.id ? (
                <LinearGradient
                  colors={type.gradient}
                  style={styles.typeCardGradient}
                >
                  <View style={styles.typeIconContainer}>
                    <Text style={styles.typeIcon}>{type.icon}</Text>
                  </View>
                  <Text style={styles.typeTitle}>{type.title}</Text>
                  <Text style={styles.typeSubtitle}>{type.subtitle}</Text>
                  <View style={styles.checkmark}>
                    <Text style={styles.checkmarkText}>✓</Text>
                  </View>
                </LinearGradient>
              ) : (
                <View style={styles.typeCardContent}>
                  <View style={styles.typeIconContainer}>
                    <Text style={styles.typeIcon}>{type.icon}</Text>
                  </View>
                  <Text style={styles.typeTitleInactive}>{type.title}</Text>
                  <Text style={styles.typeSubtitleInactive}>{type.subtitle}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Next Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextButton, !selectedType && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!selectedType}
          activeOpacity={0.9}
        >
          {selectedType ? (
            <LinearGradient
              colors={[theme.colors.primary[500], theme.colors.primary[600]]}
              style={styles.nextButtonGradient}
            >
              <Text style={styles.nextButtonText}>Continuă</Text>
              <Text style={styles.nextButtonArrow}>→</Text>
            </LinearGradient>
          ) : (
            <View style={styles.nextButtonDisabledContent}>
              <Text style={styles.nextButtonTextDisabled}>Alege un tip</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing['2xl'],
  },
  
  // Header
  headerSection: {
    marginBottom: theme.spacing['3xl'],
  },
  title: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  subtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.base,
  },
  
  // Grid
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.md,
  },
  typeCard: {
    width: (width - theme.spacing.xl * 2 - theme.spacing.md) / 2,
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  typeCardSelected: {
    ...theme.shadows.xl,
  },
  typeCardGradient: {
    padding: theme.spacing.xl,
    minHeight: 180,
    justifyContent: 'space-between',
    position: 'relative',
  },
  typeCardContent: {
    padding: theme.spacing.xl,
    minHeight: 180,
    backgroundColor: theme.colors.background.primary,
    justifyContent: 'space-between',
  },
  typeIconContainer: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  typeIcon: {
    fontSize: 32,
  },
  typeTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  typeSubtitle: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  typeTitleInactive: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  typeSubtitleInactive: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  checkmark: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text.inverse,
  },
  
  // Footer
  footer: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xl,
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  nextButton: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  nextButtonDisabled: {
    ...theme.shadows.none,
  },
  nextButtonGradient: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.lg,
  },
  nextButtonDisabledContent: {
    backgroundColor: theme.colors.gray[200],
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderRadius: theme.borderRadius.xl,
  },
  nextButtonText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginRight: theme.spacing.sm,
  },
  nextButtonArrow: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.text.inverse,
  },
  nextButtonTextDisabled: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.gray[400],
  },
});