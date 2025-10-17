import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

interface Props {
  onNext: (data: any) => void;
  onComplete: () => void;
  initialData?: any;
}

export default function WizardStep5({ onNext, onComplete, initialData }: Props) {
  const [selectedOption, setSelectedOption] = useState(initialData?.monitoringLevel || '');

  const monitoringOptions = [
    {
      id: 'full',
      icon: '🎯',
      title: 'Monitorizare Completă',
      subtitle: 'AI + Vizite + Rapoarte săptămânale',
      features: [
        'Analiză foto cu AI',
        'Vizite pe șantier',
        'Rapoarte săptămânale',
        'Alerts în timp real',
        'Quality tracking',
        'Budget monitoring'
      ],
      price: '+ 5% din valoarea proiectului',
      gradient: [theme.colors.primary[500], theme.colors.primary[600]] as const,
      recommended: true,
    },
    {
      id: 'standard',
      icon: '📊',
      title: 'Monitorizare Standard',
      subtitle: 'Rapoarte bi-săptămânale + AI basic',
      features: [
        'Rapoarte bi-săptămânale',
        'Analiză foto AI',
        'Budget tracking',
        'Alerts importante'
      ],
      price: '+ 3% din valoarea proiectului',
      gradient: [theme.colors.secondary[500], theme.colors.secondary[600]] as const,
      recommended: false,
    },
    {
      id: 'basic',
      icon: '📱',
      title: 'Monitorizare Simplă',
      subtitle: 'Doar rapoarte lunare',
      features: [
        'Rapoarte lunare',
        'Analiză foto (manual)',
        'Budget basic'
      ],
      price: '+ 1% din valoarea proiectului',
      gradient: [theme.colors.accent[500], theme.colors.accent[600]] as const,
      recommended: false,
    },
    {
      id: 'none',
      icon: '🔓',
      title: 'Fără Monitorizare',
      subtitle: 'Gestionezi singur proiectul',
      features: [
        'Acces la dashboard',
        'Documente în platformă',
        'Chat cu firma'
      ],
      price: 'Gratuit',
      gradient: ['#6B7280', '#4B5563'] as const,
      recommended: false,
    },
  ];

  const handleComplete = () => {
    if (!selectedOption) return;

    const option = monitoringOptions.find(o => o.id === selectedOption);
    
    // Doar salvează datele - handleNext din wizard va face submit automat
    // pentru că e ultimul pas (currentStep === TOTAL_STEPS - 1)
    onNext({
      monitoringLevel: selectedOption,
      monitoringPrice: option?.price,
      features: option?.features
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Monitorizare Șantier</Text>
          <Text style={styles.subtitle}>
            Alege nivelul de monitorizare pentru proiectul tău
          </Text>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconContainer}>
            <Text style={styles.infoIcon}>💡</Text>
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>De ce monitorizare?</Text>
            <Text style={styles.infoText}>
              Statisticile arată că proiectele monitorizate regulat au cu 40% mai puține probleme și finalizare la timp în 85% din cazuri.
            </Text>
          </View>
        </View>

        {/* Options */}
        <View style={styles.optionsContainer}>
          {monitoringOptions.map((option) => (
            <TouchableOpacity
              key={option.id}
              style={[
                styles.optionCard,
                selectedOption === option.id && styles.optionCardSelected,
              ]}
              onPress={() => setSelectedOption(option.id)}
              activeOpacity={0.9}
            >
              {selectedOption === option.id ? (
                <LinearGradient
                  colors={option.gradient}
                  style={styles.optionGradient}
                >
                  {option.recommended && (
                    <View style={styles.recommendedBadge}>
                      <Text style={styles.recommendedText}>RECOMANDAT</Text>
                    </View>
                  )}
                  
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionIcon}>{option.icon}</Text>
                    <View style={styles.checkmark}>
                      <Text style={styles.checkmarkText}>✓</Text>
                    </View>
                  </View>
                  
                  <Text style={styles.optionTitle}>{option.title}</Text>
                  <Text style={styles.optionSubtitle}>{option.subtitle}</Text>
                  
                  <View style={styles.featuresContainer}>
                    {option.features.map((feature, index) => (
                      <View key={index} style={styles.featureItem}>
                        <Text style={styles.featureBullet}>✓</Text>
                        <Text style={styles.featureText}>{feature}</Text>
                      </View>
                    ))}
                  </View>
                  
                  <View style={styles.priceContainer}>
                    <Text style={styles.priceLabel}>Cost:</Text>
                    <Text style={styles.priceValue}>{option.price}</Text>
                  </View>
                </LinearGradient>
              ) : (
                <View style={styles.optionContent}>
                  {option.recommended && (
                    <View style={[styles.recommendedBadge, styles.recommendedBadgeInactive]}>
                      <Text style={styles.recommendedTextInactive}>RECOMANDAT</Text>
                    </View>
                  )}
                  
                  <View style={styles.optionHeader}>
                    <Text style={styles.optionIcon}>{option.icon}</Text>
                  </View>
                  
                  <Text style={styles.optionTitleInactive}>{option.title}</Text>
                  <Text style={styles.optionSubtitleInactive}>{option.subtitle}</Text>
                  
                  <View style={styles.featuresContainer}>
                    {option.features.map((feature, index) => (
                      <View key={index} style={styles.featureItem}>
                        <Text style={styles.featureBulletInactive}>✓</Text>
                        <Text style={styles.featureTextInactive}>{feature}</Text>
                      </View>
                    ))}
                  </View>
                  
                  <View style={styles.priceContainer}>
                    <Text style={styles.priceLabelInactive}>Cost:</Text>
                    <Text style={styles.priceValueInactive}>{option.price}</Text>
                  </View>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Complete Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.completeButton, !selectedOption && styles.completeButtonDisabled]}
          onPress={handleComplete}
          disabled={!selectedOption}
          activeOpacity={0.9}
        >
          {selectedOption ? (
            <LinearGradient
              colors={[theme.colors.primary[500], theme.colors.primary[600]]}
              style={styles.completeButtonGradient}
            >
              <Text style={styles.completeButtonText}>🎉 Finalizează Proiect</Text>
            </LinearGradient>
          ) : (
            <View style={styles.completeButtonDisabledContent}>
              <Text style={styles.completeButtonTextDisabled}>Alege o opțiune</Text>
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
    marginBottom: theme.spacing['2xl'],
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
  
  // Info Card
  infoCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.secondary[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.secondary[200],
    marginBottom: theme.spacing['2xl'],
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.secondary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  infoIcon: {
    fontSize: 20,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.secondary[900],
    marginBottom: theme.spacing.xs,
  },
  infoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.secondary[800],
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.sm,
  },
  
  // Options
  optionsContainer: {
    gap: theme.spacing.lg,
    marginBottom: theme.spacing['2xl'],
  },
  optionCard: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  optionCardSelected: {
    ...theme.shadows.xl,
  },
  optionGradient: {
    padding: theme.spacing.xl,
    position: 'relative',
  },
  optionContent: {
    padding: theme.spacing.xl,
    backgroundColor: theme.colors.background.primary,
    position: 'relative',
  },
  recommendedBadge: {
    position: 'absolute',
    top: theme.spacing.md,
    right: theme.spacing.md,
    backgroundColor: 'rgba(255,255,255,0.3)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  recommendedBadgeInactive: {
    backgroundColor: theme.colors.primary[100],
  },
  recommendedText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '800',
    color: theme.colors.text.inverse,
    letterSpacing: 0.5,
  },
  recommendedTextInactive: {
    color: theme.colors.primary[700],
  },
  optionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  optionIcon: {
    fontSize: 40,
  },
  checkmark: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text.inverse,
  },
  optionTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  optionSubtitle: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
    marginBottom: theme.spacing.lg,
  },
  optionTitleInactive: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  optionSubtitleInactive: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
    marginBottom: theme.spacing.lg,
  },
  
  // Features
  featuresContainer: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureBullet: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.text.inverse,
    marginRight: theme.spacing.sm,
  },
  featureText: {
    fontSize: theme.typography.sizes.sm,
    color: 'rgba(255,255,255,0.95)',
    fontWeight: '500',
  },
  featureBulletInactive: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.primary[500],
    marginRight: theme.spacing.sm,
  },
  featureTextInactive: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  
  // Price
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  priceLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginRight: theme.spacing.sm,
  },
  priceValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  priceLabelInactive: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginRight: theme.spacing.sm,
  },
  priceValueInactive: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  
  // Footer
  footer: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xl,
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  completeButton: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  completeButtonDisabled: {
    ...theme.shadows.none,
  },
  completeButtonGradient: {
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
  },
  completeButtonDisabledContent: {
    backgroundColor: theme.colors.gray[200],
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    borderRadius: theme.borderRadius.xl,
  },
  completeButtonText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  completeButtonTextDisabled: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.gray[400],
  },
});
