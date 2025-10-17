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

export default function WizardStep3({ onNext, initialData }: Props) {
  const [area, setArea] = useState(initialData?.area || '');
  const [floors, setFloors] = useState(initialData?.floors || '');
  const [rooms, setRooms] = useState(initialData?.rooms || '');
  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!area.trim()) {
      newErrors.area = 'Suprafața este obligatorie';
    } else if (isNaN(Number(area)) || Number(area) <= 0) {
      newErrors.area = 'Introdu o suprafață validă';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validate()) return;
    
    onNext({
      area: Number(area),
      floors: floors.trim() ? Number(floors) : undefined,
      rooms: rooms.trim() ? Number(rooms) : undefined,
    });
  };

  const isValid = area.trim().length > 0 && !isNaN(Number(area)) && Number(area) > 0;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Detalii Tehnice</Text>
          <Text style={styles.subtitle}>
            Informațiile tehnice ajută la estimarea bugetului
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <FormField
            label="Suprafață Utilă"
            value={area}
            onChangeText={setArea}
            placeholder="ex: 120"
            required
            keyboardType="numeric"
            error={errors.area}
            suffix="m²"
          />

          <FormField
            label="Număr Etaje (opțional)"
            value={floors}
            onChangeText={setFloors}
            placeholder="ex: 2"
            keyboardType="numeric"
            error={errors.floors}
          />

          <FormField
            label="Număr Camere (opțional)"
            value={rooms}
            onChangeText={setRooms}
            placeholder="ex: 4"
            keyboardType="numeric"
            error={errors.rooms}
          />

          {/* Quick Presets */}
          <View style={styles.presetsSection}>
            <Text style={styles.presetsTitle}>Presetări rapide:</Text>
            <View style={styles.presets}>
              <TouchableOpacity
                style={styles.presetButton}
                onPress={() => {
                  setArea('80');
                  setFloors('1');
                  setRooms('2');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.presetText}>🏠 Mic</Text>
                <Text style={styles.presetSubtext}>80m² • 1 etaj</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.presetButton}
                onPress={() => {
                  setArea('120');
                  setFloors('2');
                  setRooms('4');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.presetText}>🏡 Mediu</Text>
                <Text style={styles.presetSubtext}>120m² • 2 etaje</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.presetButton}
                onPress={() => {
                  setArea('200');
                  setFloors('2');
                  setRooms('6');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.presetText}>🏰 Mare</Text>
                <Text style={styles.presetSubtext}>200m² • 2 etaje</Text>
              </TouchableOpacity>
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
                Completează suprafața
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
  
  // Presets
  presetsSection: {
    marginTop: theme.spacing['2xl'],
  },
  presetsTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.md,
  },
  presets: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  presetButton: {
    flex: 1,
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.primary[200],
    alignItems: 'center',
  },
  presetText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.primary[700],
    marginBottom: theme.spacing.xs,
  },
  presetSubtext: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.primary[600],
    textAlign: 'center',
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