import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FormField from '@/src/components/wizard/FormField';
import { theme } from '@/src/theme';

interface Props {
  onNext: (data: any) => void;
  initialData?: any;
}

export default function WizardStep2({ onNext, initialData }: Props) {
  const [address, setAddress] = useState(initialData?.address || '');
  const [city, setCity] = useState(initialData?.city || '');
  const [county, setCounty] = useState(initialData?.county || '');
  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!city.trim()) {
      newErrors.city = 'Orașul este obligatoriu';
    }

    if (!county.trim()) {
      newErrors.county = 'Județul este obligatoriu';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validate()) return;
    
    onNext({
      address: address.trim(),
      city: city.trim(),
      county: county.trim(),
    });
  };

  const isValid = city.trim().length > 0 && county.trim().length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Unde va fi proiectul?</Text>
          <Text style={styles.subtitle}>
            Locația ne ajută să găsim firmele locale potrivite
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <FormField
            label="Oraș"
            value={city}
            onChangeText={setCity}
            placeholder="ex: București"
            required
            error={errors.city}
            maxLength={50}
          />

          <FormField
            label="Județ"
            value={county}
            onChangeText={setCounty}
            placeholder="ex: Ilfov"
            required
            error={errors.county}
            maxLength={50}
          />

          <FormField
            label="Adresă (opțional)"
            value={address}
            onChangeText={setAddress}
            placeholder="ex: Str. Exemplu, Nr. 123"
            maxLength={200}
          />

          {/* Location Info Card */}
          <View style={styles.infoCard}>
            <View style={styles.infoIconContainer}>
              <Text style={styles.infoIcon}>🔒</Text>
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Confidențialitate</Text>
              <Text style={styles.infoText}>
                Adresa exactă va fi vizibilă doar firmelor cu care colaborezi. 
                Pentru oferte, folosim doar orașul și județul.
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Next Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextButton, !isValid && styles.nextButtonDisabled]}
          onPress={handleNext}
          disabled={!isValid}
          activeOpacity={0.9}
        >
          {isValid ? (
            <LinearGradient
              colors={[theme.colors.primary[500], theme.colors.primary[600]]}
              style={styles.nextButtonGradient}
            >
              <Text style={styles.nextButtonText}>Continuă</Text>
              <Text style={styles.nextButtonArrow}>→</Text>
            </LinearGradient>
          ) : (
            <View style={styles.nextButtonDisabledContent}>
              <Text style={styles.nextButtonTextDisabled}>
                Completează câmpurile
              </Text>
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
  
  // Form
  form: {
    gap: theme.spacing.lg,
  },
  
  // Info Card
  infoCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.gray[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    marginTop: theme.spacing.lg,
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.gray[100],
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
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  infoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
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