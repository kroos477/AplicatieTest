import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import StepIndicator from '@/src/components/wizard/StepIndicator';
import WizardStep0 from '@/src/components/wizard/steps/WizardStep0';
import WizardStep1 from '@/src/components/wizard/steps/WizardStep1';
import WizardStep2 from '@/src/components/wizard/steps/WizardStep2';
import WizardStep3 from '@/src/components/wizard/steps/WizardStep3';
import WizardStep4 from '@/src/components/wizard/steps/WizardStep4';
import WizardStep5 from '@/src/components/wizard/steps/WizardStep5';
import { theme } from '@/src/theme';
import { projectService } from '@/src/services/projectService';
import { useAuthStore } from '@/src/store/authStore';

const TOTAL_STEPS = 6;

export default function WizardScreen() {
  const router = useRouter();
  const { step } = useLocalSearchParams();
  const { user, isGuest } = useAuthStore();
  const currentStep = parseInt(step as string) || 0;
  
  const [projectData, setProjectData] = useState<any>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    // Animate on step change
    fadeAnim.setValue(0);
    slideAnim.setValue(50);
    
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentStep]);

  const handleNext = (data: any) => {
    setProjectData({ ...projectData, ...data });
    
    if (currentStep < TOTAL_STEPS - 1) {
      router.push(`/wizard/${currentStep + 1}`);
    } else {
      handleSubmit({ ...projectData, ...data });
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      router.back();
    } else {
      router.back();
    }
  };

 const handleSubmit = async (finalData: any) => {
  if (isGuest) {
    Alert.alert(
      'Creează cont',
      'Trebuie să ai un cont pentru a salva proiectul. Vrei să creezi un cont acum?',
      [
        { text: 'Mai târziu', style: 'cancel' },
        {
          text: 'Creează cont',
          onPress: () => router.push('/(auth)/signup'),
        },
      ]
    );
    return;
  }

  try {
    setIsSubmitting(true);
    
    console.log('📋 ===== DATE FINALE WIZARD =====');
    console.log('📋 finalData:', JSON.stringify(finalData, null, 2));
    
    // 🔧 FIX: Payload CORECT conform cu modelul Project.js
    const projectPayload = {
      // ⬅️ REQUIRED FIELDS
      title: finalData.title || 'Proiect nou',
      type: finalData.type || 'casa',  // ⬅️ IMPORTANT! Enum: casa, gard, extensie, renovare, altele
      
      // Budget - REQUIRED în model!
      budget: {
        min: parseFloat(finalData.budgetMin) || 0,
        max: parseFloat(finalData.budgetMax) || 0,
        currency: 'EUR',
      },
      
      // ⬅️ OPTIONAL FIELDS
      description: finalData.description || '',
      
      // Locație - toate opționale
      location: {
        city: finalData.city || '',
        county: finalData.county || '',
        address: finalData.address || '',
        // coordinates opționale
        ...(finalData.coordinates && { coordinates: finalData.coordinates }),
      },
      
      // Detalii tehnice - toate opționale
      technical: {
        area: parseFloat(finalData.area) || undefined,
        floors: parseInt(finalData.floors) || undefined,
        rooms: parseInt(finalData.rooms) || undefined,
        // isEco: false by default în model
      },
      
      // Cerințe opționale
      ...(finalData.requirements && { requirements: finalData.requirements }),
      
      // ❌ NU mai trimitem:
      // - timeline (backend creează automat ca array!)
      // - status (backend setează la 'idea')
      // - userId (backend setează din JWT)
    };
    
    console.log('📤 ===== PAYLOAD TRIMIS LA BACKEND =====');
    console.log('📤 projectPayload:', JSON.stringify(projectPayload, null, 2));
    
    // Verificare înainte de trimitere
    if (!projectPayload.title || projectPayload.title.length < 5) {
      throw 'Titlul trebuie să aibă minim 5 caractere';
    }
    
    if (!projectPayload.type || !['casa', 'gard', 'extensie', 'renovare', 'altele'].includes(projectPayload.type)) {
      throw 'Tip de proiect invalid. Alege: casa, gard, extensie, renovare sau altele';
    }
    
    if (!projectPayload.budget.min || !projectPayload.budget.max) {
      throw 'Bugetul minim și maxim sunt obligatorii';
    }
    
    if (projectPayload.budget.max < projectPayload.budget.min) {
      throw 'Bugetul maxim trebuie să fie mai mare decât cel minim';
    }

    console.log('✅ Validare payload: OK');
    console.log('🚀 Trimit request la backend...');

    const response = await projectService.createProject(projectPayload);
    
    console.log('✅ ===== RĂSPUNS DE LA BACKEND =====');
    console.log('✅ response:', JSON.stringify(response, null, 2));
    
    Alert.alert(
      '✅ Proiect Creat!',
      'Proiectul tău a fost creat cu succes. Vei primi oferte de la firme în curând.',
      [
        {
          text: 'Vezi Proiectul',
          onPress: () => router.push('/(tabs)/projects'),
        },
      ]
    );
    
  } catch (error: any) {
    console.error('❌ ===== EROARE CREARE PROIECT =====');
    console.error('❌ error:', error);
    console.error('❌ error.message:', error.message);
    console.error('❌ error.stack:', error.stack);
    
    // Mesaje de eroare user-friendly
    let errorMessage = 'Nu s-a putut crea proiectul. Te rog încearcă din nou.';
    
    if (typeof error === 'string') {
      errorMessage = error;
    } else if (error.message) {
      // Verifică tipuri comune de erori
      if (error.message.includes('Network Error') || error.message.includes('ECONNREFUSED')) {
        errorMessage = 'Nu se poate conecta la server. Verifică dacă backend-ul rulează și IP-ul este corect.';
      } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
        errorMessage = 'Sesiune expirată. Te rog reconectează-te.';
      } else if (error.message.includes('ValidationError') || error.message.includes('enum')) {
        errorMessage = 'Date invalide. Verifică că ai completat corect toate câmpurile.';
      } else if (error.message.includes('required')) {
        errorMessage = 'Câmpuri obligatorii lipsă. Verifică formularul.';
      } else {
        errorMessage = error.message;
      }
    }
    
    Alert.alert(
      '❌ Eroare',
      errorMessage,
      [
        { text: 'OK' }
      ]
    );
    
  } finally {
    setIsSubmitting(false);
  }
};

  const renderStep = () => {
    const animatedStyle = {
      opacity: fadeAnim,
      transform: [{ translateY: slideAnim }],
    };

    switch (currentStep) {
      case 0:
        return (
          <Animated.View style={animatedStyle}>
            <WizardStep0 onNext={handleNext} initialData={projectData} />
          </Animated.View>
        );
      case 1:
        return (
          <Animated.View style={animatedStyle}>
            <WizardStep1 onNext={handleNext} initialData={projectData} />
          </Animated.View>
        );
      case 2:
        return (
          <Animated.View style={animatedStyle}>
            <WizardStep2 onNext={handleNext} initialData={projectData} />
          </Animated.View>
        );
      case 3:
        return (
          <Animated.View style={animatedStyle}>
            <WizardStep3 onNext={handleNext} initialData={projectData} />
          </Animated.View>
        );
      case 4:
        return (
          <Animated.View style={animatedStyle}>
            <WizardStep4
              onNext={handleNext}
              initialData={projectData}
            />
          </Animated.View>
        );
      case 5:
        return (
          <Animated.View style={animatedStyle}>
            <WizardStep5
              onNext={handleNext}
              onComplete={() => handleSubmit(projectData)}
              initialData={projectData}
            />
          </Animated.View>
        );
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Modern Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.8}
        >
          <View style={styles.backButtonIcon}>
            <Text style={styles.backButtonText}>←</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>Proiect Nou</Text>
          <Text style={styles.headerSubtitle}>Ghid pas cu pas</Text>
        </View>
        <View style={styles.headerRight} />
      </View>

      {/* Step Indicator */}
      <StepIndicator currentStep={currentStep} totalSteps={TOTAL_STEPS} />

      {/* Content */}
      <KeyboardAvoidingView
        style={styles.content}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {renderStep()}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  
  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background.tertiary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonIcon: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 20,
    color: theme.colors.text.primary,
    fontWeight: '600',
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  headerSubtitle: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
    marginTop: 2,
  },
  headerRight: {
    width: 40,
  },
  
  // Content
  content: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing['4xl'],
  },
});
