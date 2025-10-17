import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
  TextInput,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import * as Speech from 'expo-speech';

import { theme } from '@/src/theme';
import GradientButton from '@/src/components/common/GradientButton';
import ProgressRing from '@/src/components/common/ProgressRing';
import { aiService } from '@/src/services/aiService';
import { projectService } from '@/src/services/projectService';
import { websocketService } from '@/src/services/websocketService';
import { haptics } from '@/src/utils/haptics';

import {
  ProjectWizardData,
  WizardStep,
  ProjectWizardProps,
  ValidationError,
  ProjectFeasibility
} from '@/src/types/projectWizard';

const WIZARD_STEPS: WizardStep[] = [
  {
    id: 0,
    title: 'Ideea Inițială',
    subtitle: 'Descrie proiectul tău',
    description: 'Spune-ne ce vrei să construiești și vom analiza fezabilitatea',
    completed: false,
    required: true,
    estimatedTime: '5-10 min'
  },
  {
    id: 1,
    title: 'Planificare Tehnică',
    subtitle: 'Detalii constructive',
    description: 'Specificații tehnice și materiale pentru proiect',
    completed: false,
    required: true,
    estimatedTime: '10-15 min'
  },
  {
    id: 2,
    title: 'Documente & Avize',
    subtitle: 'Acte necesare',
    description: 'Încarcă documentele și verifică eligibilitatea pentru autorizații',
    completed: false,
    required: true,
    estimatedTime: '15-20 min'
  },
  {
    id: 3,
    title: 'Buget & Finanțare',
    subtitle: 'Plan financiar',
    description: 'Estimează costurile și explorează opțiuni de finanțare',
    completed: false,
    required: true,
    estimatedTime: '10-15 min'
  },
  {
    id: 4,
    title: 'Timeline',
    subtitle: 'Calendar proiect',
    description: 'Planifică etapele și termenele limită',
    completed: false,
    required: true,
    estimatedTime: '5-10 min'
  },
  {
    id: 5,
    title: 'Preferințe',
    subtitle: 'Finalizare',
    description: 'Setează prioritățile și începe proiectul',
    completed: false,
    required: true,
    estimatedTime: '5 min'
  }
];

export default function ProjectWizard({
  initialData,
  onComplete,
  onStepChange,
  onSaveDraft
}: ProjectWizardProps) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [feasibility, setFeasibility] = useState<ProjectFeasibility | null>(null);

  const [wizardData, setWizardData] = useState<Partial<ProjectWizardData>>({
    projectIdea: {
      description: '',
      type: 'casa',
      budget: 0,
      location: '',
      surface: 0,
      photos: [],
      voiceNote: '',
    },
    technicalDetails: {
      constructionType: 'noua',
      surface: 0,
      rooms: 0,
      bathrooms: 0,
      floors: 1,
      material: 'caramida',
      insulation: 'standard',
      heating: 'gaz',
      renewable: {
        solarPanels: false,
        windTurbine: false,
        rainwater: false,
      },
    },
    documents: {
      landRegistry: { hasCertificate: false },
      urbanismCertificate: { hasCertificate: false },
      propertyDeed: { hasDeed: false },
      topography: { hasTopo: false },
    },
    budget: {
      totalBudget: 0,
      materialBudget: 0,
      laborBudget: 0,
      permitBudget: 0,
      contingency: 0,
      financing: {
        type: 'cash',
      },
    },
    timeline: {
      startDate: new Date(),
      endDate: new Date(),
      phases: {
        planning: { duration: 2, startDate: new Date() },
        permits: { duration: 4, startDate: new Date() },
        materials: { duration: 1, startDate: new Date() },
        construction: { duration: 12, startDate: new Date() },
        finishing: { duration: 4, startDate: new Date() },
      },
    },
    preferences: {
      ecoFriendly: false,
      smartHome: false,
      accessibility: false,
      style: 'modern',
      priority: 'quality',
    },
    ...initialData,
  });

  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [isListening, setIsListening] = useState(false);

  // WebSocket connection for real-time updates
  useEffect(() => {
    websocketService.on('project_feasibility', handleFeasibilityUpdate);
    websocketService.on('ai_suggestion', handleAISuggestion);

    return () => {
      websocketService.off('project_feasibility', handleFeasibilityUpdate);
      websocketService.off('ai_suggestion', handleAISuggestion);
    };
  }, []);

  const handleFeasibilityUpdate = useCallback((data: ProjectFeasibility) => {
    setFeasibility(data);
    setAnalyzing(false);
  }, []);

  const handleAISuggestion = useCallback((suggestion: any) => {
    // Handle AI suggestions in real-time
    console.log('AI Suggestion:', suggestion);
  }, []);

  // Auto-save draft every 30 seconds
  useEffect(() => {
    const autoSaveInterval = setInterval(() => {
      if (onSaveDraft && Object.keys(wizardData).length > 0) {
        onSaveDraft(wizardData);
      }
    }, 30000);

    return () => clearInterval(autoSaveInterval);
  }, [wizardData, onSaveDraft]);

  const updateWizardData = (section: keyof ProjectWizardData, data: any) => {
    setWizardData(prev => ({
      ...prev,
      [section]: { ...prev[section], ...data }
    }));

    // Clear errors for updated fields
    setErrors(prev => prev.filter(error => !error.field.includes(section)));
  };

  const validateCurrentStep = (): boolean => {
    const newErrors: ValidationError[] = [];

    switch (currentStep) {
      case 0: // Project Idea
        if (!wizardData.projectIdea?.description?.trim()) {
          newErrors.push({ field: 'projectIdea.description', message: 'Descrie proiectul tău' });
        }
        if (!wizardData.projectIdea?.location?.trim()) {
          newErrors.push({ field: 'projectIdea.location', message: 'Specifică locația' });
        }
        if (!wizardData.projectIdea?.budget || wizardData.projectIdea.budget <= 0) {
          newErrors.push({ field: 'projectIdea.budget', message: 'Bugetul trebuie să fie mai mare decât 0' });
        }
        break;

      case 1: // Technical Details
        if (!wizardData.technicalDetails?.surface || wizardData.technicalDetails.surface <= 0) {
          newErrors.push({ field: 'technicalDetails.surface', message: 'Suprafața trebuie să fie mai mare decât 0' });
        }
        break;

      case 2: // Documents
        // Documents are optional but if provided, should be valid
        break;

      case 3: // Budget
        if (!wizardData.budget?.totalBudget || wizardData.budget.totalBudget <= 0) {
          newErrors.push({ field: 'budget.totalBudget', message: 'Bugetul total este obligatoriu' });
        }
        break;
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const analyzeProjectFeasibility = async () => {
    if (!wizardData.projectIdea?.description) return;

    setAnalyzing(true);
    try {
      const analysis = await aiService.analyzeProjectFeasibility({
        description: wizardData.projectIdea.description,
        type: wizardData.projectIdea.type,
        budget: wizardData.projectIdea.budget,
        location: wizardData.projectIdea.location,
        surface: wizardData.projectIdea.surface,
      });

      setFeasibility(analysis);
    } catch (error) {
      console.error('Error analyzing feasibility:', error);
      Alert.alert('Eroare', 'Nu am putut analiza fezabilitatea proiectului');
    } finally {
      setAnalyzing(false);
    }
  };

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const imageUri = result.assets[0].uri;

        // Convert to base64 for upload
        const base64 = await FileSystem.readAsStringAsync(imageUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        updateWizardData('projectIdea', {
          photos: [...(wizardData.projectIdea?.photos || []), `data:image/jpeg;base64,${base64}`],
        });
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Eroare', 'Nu am putut încărca imaginea');
    }
  };

  const pickDocument = async (documentType: string) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
      });

      if (result.type === 'success') {
        // Upload document to server
        const formData = new FormData();
        formData.append('document', {
          uri: result.uri,
          name: result.name,
          type: result.mimeType,
        } as any);

        // Update wizard data with document info
        updateWizardData('documents', {
          [documentType]: {
            hasCertificate: true,
            file: result.uri,
          },
        });
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Eroare', 'Nu am putut încărca documentul');
    }
  };

  const startVoiceInput = async () => {
    try {
      const { status } = await Speech.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permisiune necesară', 'Accesul la microfon este necesar pentru input vocal');
        return;
      }

      setIsListening(true);
      Speech.speak('Descrie proiectul tău în câteva cuvinte...');

      // Note: In a real implementation, you'd use speech recognition here
      // For now, we'll simulate it
      setTimeout(() => {
        setIsListening(false);
        updateWizardData('projectIdea', {
          voiceNote: 'Casă modernă cu 3 dormitoare în București, buget 150.000 EUR',
        });
      }, 3000);
    } catch (error) {
      console.error('Error with voice input:', error);
      setIsListening(false);
    }
  };

  const nextStep = async () => {
    if (!validateCurrentStep()) {
      Alert.alert('Date incomplete', 'Completează toate câmpurile obligatorii');
      return;
    }

    await haptics.light();

    if (currentStep === 0 && wizardData.projectIdea?.description) {
      await analyzeProjectFeasibility();
    }

    if (currentStep < WIZARD_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
      onStepChange?.(currentStep + 1);
    } else {
      await completeWizard();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
      onStepChange?.(currentStep - 1);
    }
  };

  const completeWizard = async () => {
    setLoading(true);
    try {
      // Create project in backend
      const project = await projectService.createProject(wizardData as ProjectWizardData);

      // Connect to WebSocket for real-time updates
      websocketService.connect('user-id', project.id);
      websocketService.subscribeToProject(project.id);

      onComplete(wizardData as ProjectWizardData);

      Alert.alert(
        'Proiect creat cu succes!',
        'Vei primi notificări în timp real pe măsură ce proiectul avansează.',
        [
          {
            text: 'Vezi proiect',
            onPress: () => router.push(`/project/${project.id}`),
          },
        ]
      );
    } catch (error) {
      console.error('Error creating project:', error);
      Alert.alert('Eroare', 'Nu am putut crea proiectul. Încearcă din nou.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <View style={styles.stepIndicator}>
      {WIZARD_STEPS.map((step, index) => (
        <TouchableOpacity
          key={step.id}
          style={[
            styles.stepDot,
            index === currentStep && styles.activeStepDot,
            index < currentStep && styles.completedStepDot,
          ]}
          onPress={() => {
            if (index <= currentStep) {
              setCurrentStep(index);
              onStepChange?.(index);
            }
          }}
        >
          {index < currentStep ? (
            <Text style={styles.stepCheck}>✓</Text>
          ) : (
            <Text style={[styles.stepNumber, index === currentStep && styles.activeStepNumber]}>
              {step.id + 1}
            </Text>
          )}
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0:
        return <ProjectIdeaStep
          data={wizardData.projectIdea}
          onUpdate={(data) => updateWizardData('projectIdea', data)}
          errors={errors}
          onPickImage={pickImage}
          onVoiceInput={startVoiceInput}
          isListening={isListening}
          feasibility={feasibility}
        />;
      case 1:
        return <TechnicalDetailsStep
          data={wizardData.technicalDetails}
          onUpdate={(data) => updateWizardData('technicalDetails', data)}
          errors={errors}
        />;
      case 2:
        return <DocumentsStep
          data={wizardData.documents}
          onUpdate={(data) => updateWizardData('documents', data)}
          onPickDocument={pickDocument}
        />;
      case 3:
        return <BudgetStep
          data={wizardData.budget}
          onUpdate={(data) => updateWizardData('budget', data)}
          errors={errors}
        />;
      case 4:
        return <TimelineStep
          data={wizardData.timeline}
          onUpdate={(data) => updateWizardData('timeline', data)}
        />;
      case 5:
        return <PreferencesStep
          data={wizardData.preferences}
          onUpdate={(data) => updateWizardData('preferences', data)}
        />;
      default:
        return null;
    }
  };

  const currentStepData = WIZARD_STEPS[currentStep];
  const progress = ((currentStep + 1) / WIZARD_STEPS.length) * 100;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <LinearGradient colors={['#2ECC71', '#27AE60']} style={styles.header}>
          <Text style={styles.headerTitle}>{currentStepData.title}</Text>
          <Text style={styles.headerSubtitle}>{currentStepData.subtitle}</Text>
          <Text style={styles.headerDescription}>{currentStepData.description}</Text>

          {/* Progress Ring */}
          <View style={styles.progressContainer}>
            <ProgressRing
              progress={progress}
              size={80}
              strokeWidth={6}
              color="#FFFFFF"
            >
              <Text style={styles.progressText}>
                {currentStep + 1}/{WIZARD_STEPS.length}
              </Text>
            </ProgressRing>
          </View>
        </LinearGradient>

        {/* Step Indicator */}
        {renderStepIndicator()}

        {/* Current Step Content */}
        <View style={styles.stepContent}>
          {analyzing ? (
            <View style={styles.analyzingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary[500]} />
              <Text style={styles.analyzingText}>
                🤖 AI analizează proiectul tău...
              </Text>
              <Text style={styles.analyzingSubtext}>
                Verificăm fezabilitatea și generăm recomandări personalizate
              </Text>
            </View>
          ) : (
            renderCurrentStep()
          )}
        </View>

        {/* AI Feasibility Results */}
        {feasibility && currentStep === 0 && (
          <View style={styles.feasibilityContainer}>
            <Text style={styles.feasibilityTitle}>📊 Analiză Fezabilitate</Text>

            <View style={styles.feasibilityScore}>
              <Text style={styles.scoreText}>Scor: {feasibility.score}/100</Text>
              <View style={[styles.scoreBar, { width: `${feasibility.score}%` }]} />
            </View>

            {feasibility.issues.length > 0 && (
              <View style={styles.issuesContainer}>
                <Text style={styles.issuesTitle}>⚠️ Aspecte de atenție:</Text>
                {feasibility.issues.map((issue, index) => (
                  <Text key={index} style={styles.issueText}>• {issue}</Text>
                ))}
              </View>
            )}

            <View style={styles.costEstimate}>
              <Text style={styles.costTitle}>💰 Estimare costuri:</Text>
              <Text style={styles.costText}>
                {feasibility.estimatedCost.min.toLocaleString()} - {feasibility.estimatedCost.max.toLocaleString()} {feasibility.estimatedCost.currency}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Navigation Buttons */}
      <View style={styles.navigation}>
        <TouchableOpacity
          style={[styles.navButton, currentStep === 0 && styles.disabledButton]}
          onPress={prevStep}
          disabled={currentStep === 0}
        >
          <Text style={[styles.navButtonText, currentStep === 0 && styles.disabledText]}>
            Înapoi
          </Text>
        </TouchableOpacity>

        <View style={styles.stepCounter}>
          <Text style={styles.stepCounterText}>
            Pasul {currentStep + 1} din {WIZARD_STEPS.length}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.navButton}
          onPress={nextStep}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.navButtonText}>
              {currentStep === WIZARD_STEPS.length - 1 ? 'Finalizează' : 'Înainte'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// Individual step components will be implemented next
const ProjectIdeaStep = ({ data, onUpdate, errors, onPickImage, onVoiceInput, isListening, feasibility }: any) => (
  <View style={styles.stepContainer}>
    <Text style={styles.stepLabel}>Descrie proiectul tău</Text>
    <TextInput
      style={[styles.textInput, styles.textArea]}
      placeholder="Ex: Vreau să construiesc o casă modernă cu 3 dormitoare în București..."
      value={data?.description}
      onChangeText={(text) => onUpdate({ description: text })}
      multiline
      numberOfLines={4}
    />

    <View style={styles.row}>
      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Tip proiect</Text>
        <TouchableOpacity style={styles.pickerButton}>
          <Text style={styles.pickerText}>{data?.type || 'Selectează tipul'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Locație</Text>
        <TextInput
          style={styles.textInput}
          placeholder="Ex: București, Sector 1"
          value={data?.location}
          onChangeText={(text) => onUpdate({ location: text })}
        />
      </View>
    </View>

    <View style={styles.row}>
      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Suprafață (m²)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="120"
          value={data?.surface?.toString()}
          onChangeText={(text) => onUpdate({ surface: parseInt(text) || 0 })}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Buget (EUR)</Text>
        <TextInput
          style={styles.textInput}
          placeholder="150.000"
          value={data?.budget?.toString()}
          onChangeText={(text) => onUpdate({ budget: parseInt(text) || 0 })}
          keyboardType="numeric"
        />
      </View>
    </View>

    <TouchableOpacity style={styles.voiceButton} onPress={onVoiceInput}>
      <Text style={styles.voiceButtonIcon}>{isListening ? '🎤' : '🎙️'}</Text>
      <Text style={styles.voiceButtonText}>
        {isListening ? 'Ascult...' : 'Descrie vocal'}
      </Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.imageButton} onPress={onPickImage}>
      <Text style={styles.imageButtonIcon}>📷</Text>
      <Text style={styles.imageButtonText}>Adaugă poze</Text>
    </TouchableOpacity>
  </View>
);

const TechnicalDetailsStep = ({ data, onUpdate, errors }: any) => (
  <View style={styles.stepContainer}>
    <Text style={styles.stepLabel}>Tip construcție</Text>
    <TouchableOpacity style={styles.pickerButton}>
      <Text style={styles.pickerText}>{data?.constructionType || 'Selectează'}</Text>
    </TouchableOpacity>

    <View style={styles.row}>
      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Suprafață totală (m²)</Text>
        <TextInput
          style={styles.textInput}
          value={data?.surface?.toString()}
          onChangeText={(text) => onUpdate({ surface: parseInt(text) || 0 })}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Număr camere</Text>
        <TextInput
          style={styles.textInput}
          value={data?.rooms?.toString()}
          onChangeText={(text) => onUpdate({ rooms: parseInt(text) || 0 })}
          keyboardType="numeric"
        />
      </View>
    </View>

    <View style={styles.row}>
      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Băi</Text>
        <TextInput
          style={styles.textInput}
          value={data?.bathrooms?.toString()}
          onChangeText={(text) => onUpdate({ bathrooms: parseInt(text) || 0 })}
          keyboardType="numeric"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.stepLabel}>Etaje</Text>
        <TextInput
          style={styles.textInput}
          value={data?.floors?.toString()}
          onChangeText={(text) => onUpdate({ floors: parseInt(text) || 0 })}
          keyboardType="numeric"
        />
      </View>
    </View>
  </View>
);

const DocumentsStep = ({ data, onUpdate, onPickDocument }: any) => (
  <View style={styles.stepContainer}>
    <TouchableOpacity
      style={styles.documentButton}
      onPress={() => onPickDocument('landRegistry')}
    >
      <Text style={styles.documentIcon}>📄</Text>
      <View style={styles.documentInfo}>
        <Text style={styles.documentTitle}>Certificat Urbanism</Text>
        <Text style={styles.documentStatus}>
          {data?.landRegistry?.hasCertificate ? '✅ Încărcat' : '📋 Necesar'}
        </Text>
      </View>
    </TouchableOpacity>

    <TouchableOpacity
      style={styles.documentButton}
      onPress={() => onPickDocument('propertyDeed')}
    >
      <Text style={styles.documentIcon}>🏠</Text>
      <View style={styles.documentInfo}>
        <Text style={styles.documentTitle}>Act de Proprietate</Text>
        <Text style={styles.documentStatus}>
          {data?.propertyDeed?.hasDeed ? '✅ Încărcat' : '📋 Necesar'}
        </Text>
      </View>
    </TouchableOpacity>
  </View>
);

const BudgetStep = ({ data, onUpdate, errors }: any) => (
  <View style={styles.stepContainer}>
    <View style={styles.inputGroup}>
      <Text style={styles.stepLabel}>Buget total (EUR)</Text>
      <TextInput
        style={styles.textInput}
        value={data?.totalBudget?.toString()}
        onChangeText={(text) => onUpdate({ totalBudget: parseInt(text) || 0 })}
        keyboardType="numeric"
        placeholder="150.000"
      />
    </View>

    <View style={styles.inputGroup}>
      <Text style={styles.stepLabel}>Buget materiale (EUR)</Text>
      <TextInput
        style={styles.textInput}
        value={data?.materialBudget?.toString()}
        onChangeText={(text) => onUpdate({ materialBudget: parseInt(text) || 0 })}
        keyboardType="numeric"
        placeholder="80.000"
      />
    </View>

    <View style={styles.inputGroup}>
      <Text style={styles.stepLabel}>Buget manoperă (EUR)</Text>
      <TextInput
        style={styles.textInput}
        value={data?.laborBudget?.toString()}
        onChangeText={(text) => onUpdate({ laborBudget: parseInt(text) || 0 })}
        keyboardType="numeric"
        placeholder="50.000"
      />
    </View>
  </View>
);

const TimelineStep = ({ data, onUpdate }: any) => (
  <View style={styles.stepContainer}>
    <Text style={styles.stepLabel}>Data începerii proiectului</Text>
    <TouchableOpacity style={styles.dateButton}>
      <Text style={styles.dateText}>
        {data?.startDate?.toLocaleDateString('ro-RO') || 'Selectează dată'}
      </Text>
    </TouchableOpacity>

    <Text style={styles.timelineTitle}>⏱️ Estimare durată etape:</Text>

    <View style={styles.timelineItem}>
      <Text style={styles.timelinePhase}>Planificare</Text>
      <Text style={styles.timelineDuration}>2 săptămâni</Text>
    </View>

    <View style={styles.timelineItem}>
      <Text style={styles.timelinePhase}>Autorizații</Text>
      <Text style={styles.timelineDuration}>4 săptămâni</Text>
    </View>

    <View style={styles.timelineItem}>
      <Text style={styles.timelinePhase}>Construcție</Text>
      <Text style={styles.timelineDuration}>12 săptămâni</Text>
    </View>
  </View>
);

const PreferencesStep = ({ data, onUpdate }: any) => (
  <View style={styles.stepContainer}>
    <Text style={styles.stepLabel}>Prioritate principală</Text>
    <TouchableOpacity style={styles.pickerButton}>
      <Text style={styles.pickerText}>{data?.priority || 'Selectează prioritatea'}</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.preferenceButton}>
      <Text style={styles.preferenceIcon}>🌱</Text>
      <View style={styles.preferenceInfo}>
        <Text style={styles.preferenceTitle}>Eco-friendly</Text>
        <Text style={styles.preferenceDescription}>Materiale sustenabile și eficiență energetică</Text>
      </View>
    </TouchableOpacity>

    <TouchableOpacity style={styles.preferenceButton}>
      <Text style={styles.preferenceIcon}>🏠</Text>
      <View style={styles.preferenceInfo}>
        <Text style={styles.preferenceTitle}>Smart Home</Text>
        <Text style={styles.preferenceDescription}>Automatizare și tehnologie inteligentă</Text>
      </View>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  headerDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginBottom: 16,
  },
  progressContainer: {
    marginTop: 16,
  },
  progressText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  stepDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E5E7EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  activeStepDot: {
    backgroundColor: '#2ECC71',
    transform: [{ scale: 1.2 }],
  },
  completedStepDot: {
    backgroundColor: '#10B981',
  },
  stepCheck: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  stepNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeStepNumber: {
    color: '#FFFFFF',
  },
  stepContent: {
    padding: 24,
  },
  stepContainer: {
    marginBottom: 24,
  },
  stepLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  inputGroup: {
    flex: 1,
  },
  pickerButton: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },
  pickerText: {
    fontSize: 16,
    color: '#374151',
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F3F4F6',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  voiceButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  voiceButtonText: {
    fontSize: 16,
    color: '#374151',
  },
  imageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#DBEAFE',
    borderStyle: 'dashed',
  },
  imageButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  imageButtonText: {
    fontSize: 16,
    color: '#1D4ED8',
  },
  analyzingContainer: {
    alignItems: 'center',
    padding: 40,
  },
  analyzingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
    marginBottom: 8,
  },
  analyzingSubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  feasibilityContainer: {
    backgroundColor: '#FFFFFF',
    margin: 24,
    padding: 20,
    borderRadius: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  feasibilityTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#374151',
    marginBottom: 16,
  },
  feasibilityScore: {
    marginBottom: 16,
  },
  scoreText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  scoreBar: {
    height: 8,
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  issuesContainer: {
    marginBottom: 16,
  },
  issuesTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#DC2626',
    marginBottom: 8,
  },
  issueText: {
    fontSize: 14,
    color: '#7F1D1D',
    marginBottom: 4,
  },
  costEstimate: {
    marginBottom: 16,
  },
  costTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  costText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#059669',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  navButton: {
    backgroundColor: '#2ECC71',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 100,
    alignItems: 'center',
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  disabledButton: {
    backgroundColor: '#D1D5DB',
  },
  disabledText: {
    color: '#9CA3AF',
  },
  stepCounter: {
    flex: 1,
    alignItems: 'center',
  },
  stepCounterText: {
    fontSize: 14,
    color: '#6B7280',
    fontWeight: '500',
  },
  documentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  documentIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  documentInfo: {
    flex: 1,
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  documentStatus: {
    fontSize: 14,
    color: '#6B7280',
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 16,
  },
  timelineItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 8,
  },
  timelinePhase: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  timelineDuration: {
    fontSize: 14,
    color: '#6B7280',
  },
  dateButton: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    marginBottom: 16,
  },
  dateText: {
    fontSize: 16,
    color: '#374151',
  },
  preferenceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  preferenceIcon: {
    fontSize: 24,
    marginRight: 16,
  },
  preferenceInfo: {
    flex: 1,
  },
  preferenceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },
  preferenceDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
});
