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

export default function WizardStep1({ onNext, initialData }: Props) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [errors, setErrors] = useState<any>({});

  const validate = () => {
    const newErrors: any = {};

    if (!title.trim()) {
      newErrors.title = 'Titlul este obligatoriu';
    } else if (title.length < 5) {
      newErrors.title = 'Titlul trebuie să aibă minim 5 caractere';
    }

    if (!description.trim()) {
      newErrors.description = 'Descrierea este obligatorie';
    } else if (description.length < 20) {
      newErrors.description = 'Descrierea trebuie să aibă minim 20 caractere';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (!validate()) return;
    
    onNext({
      title: title.trim(),
      description: description.trim(),
    });
  };

  const isValid = title.trim().length >= 5 && description.trim().length >= 20;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.title}>Detalii Proiect</Text>
          <Text style={styles.subtitle}>
            Descrie-ne proiectul tău pentru a primi oferte relevante
          </Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <FormField
            label="Titlu Proiect"
            value={title}
            onChangeText={setTitle}
            placeholder="ex: Construcție casă unifamilială"
            required
            error={errors.title}
            maxLength={100}
          />

          <FormField
            label="Descriere Detaliată"
            value={description}
            onChangeText={setDescription}
            placeholder="Descrie ce vrei să construiești, dimensiuni aproximative, locație, preferințe speciale..."
            required
            multiline
            error={errors.description}
            maxLength={1000}
          />

          {/* AI Suggestion Card */}
          <View style={styles.aiCard}>
            <View style={styles.aiIconContainer}>
              <Text style={styles.aiIcon}>💡</Text>
            </View>
            <View style={styles.aiContent}>
              <Text style={styles.aiTitle}>Sfat AI</Text>
              <Text style={styles.aiText}>
                Cu cât descrierea este mai detaliată, cu atât ofertele vor fi mai precise. 
                Menționează: dimensiuni, materiale preferate, buget orientativ.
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
  
  // AI Card
  aiCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.secondary[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.secondary[200],
    marginTop: theme.spacing.lg,
  },
  aiIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.secondary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  aiIcon: {
    fontSize: 20,
  },
  aiContent: {
    flex: 1,
  },
  aiTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.secondary[900],
    marginBottom: theme.spacing.xs,
  },
  aiText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.secondary[800],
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