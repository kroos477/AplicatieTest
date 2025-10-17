import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FormField from '@/src/components/wizard/FormField';
import { theme } from '@/src/theme';

interface Props {
  onNext: (data: any) => void;
  initialData?: any;
  isSubmitting?: boolean;
}

export default function WizardStep4({ onNext, initialData, isSubmitting }: Props) {
  const [budgetMin, setBudgetMin] = useState(initialData?.budgetMin || '');
  const [budgetMax, setBudgetMax] = useState(initialData?.budgetMax || '');
  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!budgetMin.trim()) {
      newErrors.budgetMin = 'Bugetul minim este obligatoriu';
    } else if (isNaN(Number(budgetMin)) || Number(budgetMin) <= 0) {
      newErrors.budgetMin = 'Introdu un buget valid';
    }

    if (!budgetMax.trim()) {
      newErrors.budgetMax = 'Bugetul maxim este obligatoriu';
    } else if (isNaN(Number(budgetMax)) || Number(budgetMax) <= 0) {
      newErrors.budgetMax = 'Introdu un buget valid';
    } else if (Number(budgetMax) < Number(budgetMin)) {
      newErrors.budgetMax = 'Bugetul maxim trebuie să fie mai mare';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validate()) return;
    
    onNext({
      budgetMin: Number(budgetMin),
      budgetMax: Number(budgetMax),
    });
  };

  const isValid = 
    budgetMin.trim().length > 0 && 
    budgetMax.trim().length > 0 && 
    !isNaN(Number(budgetMin)) && 
    !isNaN(Number(budgetMax)) && 
    Number(budgetMax) >= Number(budgetMin);

  const estimatedCost = initialData?.area ? initialData.area * 800 : 0;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Buget Estimat</Text>
          <Text style={styles.subtitle}>
            Setează intervalul bugetar pentru a primi oferte potrivite
          </Text>
        </View>

        {/* AI Estimation Card */}
        {estimatedCost > 0 && (
          <View style={styles.estimationCard}>
            <LinearGradient
              colors={[theme.colors.secondary[500], theme.colors.secondary[600]]}
              style={styles.estimationGradient}
            >
              <View style={styles.estimationIconContainer}>
                <Text style={styles.estimationIcon}>🤖</Text>
              </View>
              <View style={styles.estimationContent}>
                <Text style={styles.estimationTitle}>Estimare AI</Text>
                <Text style={styles.estimationAmount}>
                  €{estimatedCost.toLocaleString()} - €{(estimatedCost * 1.3).toLocaleString()}
                </Text>
                <Text style={styles.estimationSubtext}>
                  Bazat pe {initialData?.area}m² × €800-1040/m²
                </Text>
              </View>
            </LinearGradient>
          </View>
        )}

        {/* Form */}
        <View style={styles.form}>
          <FormField
            label="Buget Minim"
            value={budgetMin}
            onChangeText={setBudgetMin}
            placeholder="ex: 50000"
            required
            keyboardType="numeric"
            error={errors.budgetMin}
            suffix="€"
          />

          <FormField
            label="Buget Maxim"
            value={budgetMax}
            onChangeText={setBudgetMax}
            placeholder="ex: 80000"
            required
            keyboardType="numeric"
            error={errors.budgetMax}
            suffix="€"
          />

          {/* Budget Range Indicator */}
          {budgetMin && budgetMax && isValid && (
            <View style={styles.rangeIndicator}>
              <View style={styles.rangeBar}>
                <View style={styles.rangeActive} />
              </View>
              <Text style={styles.rangeText}>
                Interval: €{Number(budgetMin).toLocaleString()} - €{Number(budgetMax).toLocaleString()}
              </Text>
            </View>
          )}

          {/* Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <Text style={styles.infoIcon}>💡</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Flexibilitate = Mai multe oferte</Text>
              <Text style={styles.infoText}>
                Un interval mai larg te ajută să primești oferte de la mai multe firme și să compari mai bine.
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Submit Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.submitButton,
            (!isValid || isSubmitting) && styles.submitButtonDisabled,
          ]}
          onPress={handleNext}
          disabled={!isValid || isSubmitting}
          activeOpacity={0.9}
        >
          {isValid && !isSubmitting ? (
            <LinearGradient
              colors={[theme.colors.primary[500], theme.colors.primary[600]]}
              style={styles.submitButtonGradient}
            >
              <Text style={styles.submitButtonText}>🚀 Creează Proiect</Text>
            </LinearGradient>
          ) : (
            <View style={styles.submitButtonDisabledContent}>
              {isSubmitting ? (
                <>
                  <ActivityIndicator size="small" color={theme.colors.gray[400]} />
                  <Text style={styles.submitButtonTextDisabled}>Se creează...</Text>
                </>
              ) : (
                <Text style={styles.submitButtonTextDisabled}>
                  Completează bugetul
                </Text>
              )}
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
  
  // Estimation Card
  estimationCard: {
    marginBottom: theme.spacing['2xl'],
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  estimationGradient: {
    flexDirection: 'row',
    padding: theme.spacing.xl,
  },
  estimationIconContainer: {
    width: 56,
    height: 56,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  estimationIcon: {
    fontSize: 28,
  },
  estimationContent: {
    flex: 1,
  },
  estimationTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: theme.spacing.xs,
  },
  estimationAmount: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '800',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  estimationSubtext: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  
  // Form
  form: {
    gap: theme.spacing.lg,
  },
  
  // Range Indicator
  rangeIndicator: {
    marginTop: theme.spacing.md,
  },
  rangeBar: {
    height: 8,
    backgroundColor: theme.colors.gray[200],
    borderRadius: theme.borderRadius.sm,
    marginBottom: theme.spacing.sm,
    overflow: 'hidden',
  },
  rangeActive: {
    height: '100%',
    width: '70%',
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.borderRadius.sm,
  },
  rangeText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  
  // Info Card
  infoCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.accent[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.accent[200],
    marginTop: theme.spacing.lg,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.accent[100],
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
    color: theme.colors.accent[900],
    marginBottom: theme.spacing.xs,
  },
  infoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.accent[800],
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.sm,
  },
  
  // Footer
  footer: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.xl,
    backgroundColor: theme.colors.background.primary,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  submitButton: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.xl,
  },
  submitButtonDisabled: {
    ...theme.shadows.none,
  },
  submitButtonGradient: {
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
  },
  submitButtonDisabledContent: {
    flexDirection: 'row',
    backgroundColor: theme.colors.gray[200],
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.borderRadius.xl,
    gap: theme.spacing.sm,
  },
  submitButtonText: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  submitButtonTextDisabled: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.gray[400],
  },
});