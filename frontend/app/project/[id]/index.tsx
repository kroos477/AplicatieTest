import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { projectService } from '@/src/services/projectService';
import { theme } from '@/src/theme';
import ProjectTabs from '@/src/components/project/ProjectTabs';

export default function ProjectDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadProject();
  }, [id]);

  const loadProject = async () => {
    try {
      console.log('📋 Începere încărcare proiect cu ID:', id);
      console.log('🔑 Verificare token...');
      
      setLoading(true);
      setError(null);
      
      // Verificăm dacă avem ID valid
      if (!id) {
        throw new Error('ID-ul proiectului lipsește');
      }

      console.log('🌐 Trimit cerere către API...');
      const response = await projectService.getProject(id as string);
      
      console.log('📦 Răspuns primit de la API:', JSON.stringify(response, null, 2));
      
      if (!response) {
        throw new Error('Nu s-a primit niciun răspuns de la server');
      }
      
      const projectData = response.data || response.project || response;
      
      if (!projectData) {
        throw new Error('Datele proiectului lipsesc din răspuns');
      }
      
      console.log('✅ Date proiect procesate:', JSON.stringify(projectData, null, 2));
      setProject(projectData);
      
    } catch (error: any) {
      console.error('❌ Eroare încărcare proiect:', error);
      
      let errorMessage = 'Nu s-a putut încărca proiectul.';
      
      if (error.message) {
        if (error.message.includes('Token') || error.message.includes('sesiune')) {
          errorMessage = 'Sesiunea ta a expirat. Te rog să te reconectezi.';
        } else if (error.message.includes('găsit')) {
          errorMessage = 'Proiectul nu a fost găsit.';
        } else if (error.message.includes('conexiune') || error.message.includes('server')) {
          errorMessage = 'Nu s-a putut comunica cu serverul. Verifică conexiunea la internet.';
        } else {
          errorMessage = error.message;
        }
      }
      
      setError(errorMessage);
      Alert.alert(
        'Eroare',
        errorMessage,
        [
          { text: 'Înapoi', onPress: () => router.back() },
          { 
            text: 'Reîncearcă', 
            onPress: () => {
              setError(null);
              loadProject();
            }
          }
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  const getStatusInfo = (status: string) => {
    const statusMap: any = {
      idea: { label: 'Idee', color: theme.colors.gray[500], icon: '💡' },
      planning: { label: 'Planificare', color: theme.colors.secondary[500], icon: '📋' },
      permits: { label: 'Autorizații', color: theme.colors.accent[500], icon: '📄' },
      materials: { label: 'Materiale', color: '#8B5CF6', icon: '🏗️' },
      bidding: { label: 'Oferte', color: '#F59E0B', icon: '📊' },
      execution: { label: 'Execuție', color: theme.colors.primary[500], icon: '🔨' },
      completed: { label: 'Finalizat', color: '#22C55E', icon: '✅' },
    };
    return statusMap[status] || statusMap.idea;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Se încarcă proiectul...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !project) {
    return (
      <SafeAreaView style={styles.container}>
        <Stack.Screen options={{ headerShown: false }} />
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={styles.errorTitle}>Eroare</Text>
          <Text style={styles.errorText}>{error || 'Proiect negăsit'}</Text>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Text style={styles.backButtonText}>← Înapoi</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const statusInfo = getStatusInfo(project.status);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Stack.Screen options={{ headerShown: false }} />
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => router.back()}
        >
          <Text style={styles.backBtnText}>← Înapoi</Text>
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{project.title}</Text>
          <View style={styles.statusBadgeSmall}>
            <View style={[styles.statusDot, { backgroundColor: statusInfo.color }]} />
            <Text style={styles.statusText}>{statusInfo.label}</Text>
          </View>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn}>
            <Text style={styles.headerBtnText}>⋮</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Project Tabs */}
      <ProjectTabs project={project} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.lg,
  },
  errorTitle: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.md,
  },
  errorText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  backButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
  },
  backButtonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  backBtn: {
    padding: theme.spacing.sm,
  },
  backBtnText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.primary[600],
    fontWeight: '600',
  },
  headerCenter: {
    flex: 1,
    marginHorizontal: theme.spacing.md,
  },
  headerTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  statusBadgeSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  headerBtn: {
    padding: theme.spacing.sm,
  },
  headerBtnText: {
    fontSize: 20,
  },
});