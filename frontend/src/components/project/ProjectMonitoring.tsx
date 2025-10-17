import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '@/src/theme';
import { projectService } from '@/src/services/projectService';
import GradientButton from '@/src/components/common/GradientButton';
import { haptics } from '@/src/utils/haptics';

interface Props {
  project: any;
}

export default function ProjectMonitoring({ project }: Props) {
  const [photos, setPhotos] = useState<any[]>([]);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadProgress();
  }, [project._id]);

  const loadProgress = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProjectStatus(project._id);
      setProgress(response.data?.progress || 0);
      setPhotos(response.data?.photos || []);
    } catch (error) {
      console.error('Error loading progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUploadPhoto = async () => {
    try {
      await haptics.medium();

      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('❌ Permisiune necesară', 'Permisiunea pentru cameră este necesară pentru a încărca poze');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (result.canceled) return;

      setUploading(true);
      const photo = result.assets[0];

      const formData = new FormData();
      formData.append('photo', {
        uri: photo.uri,
        name: 'progress.jpg',
        type: 'image/jpeg',
      } as any);

      await projectService.updateProgress(project._id, formData);
      Alert.alert('✅ Succes', 'Poză încărcată! AI va analiza în scurt timp');
      loadProgress();
    } catch (error: any) {
      Alert.alert('❌ Eroare', error.message || 'Nu s-a putut încărca poza');
    } finally {
      setUploading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Progress Overview */}
      <View style={styles.progressSection}>
        <Text style={styles.sectionTitle}>Progres Șantier</Text>
        
        <View style={styles.progressCard}>
          <LinearGradient
            colors={[theme.colors.primary[500], theme.colors.primary[600]]}
            style={styles.progressGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View style={styles.progressContent}>
              <Text style={styles.progressValue}>{progress}%</Text>
              <Text style={styles.progressLabel}>Completat</Text>
            </View>
            
            <View style={styles.progressStats}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>32</Text>
                <Text style={styles.statLabel}>Zile lucrate</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <Text style={styles.statValue}>48</Text>
                <Text style={styles.statLabel}>Zile estimate</Text>
              </View>
            </View>
          </LinearGradient>
        </View>
      </View>

      {/* Upload Photo */}
      <View style={styles.uploadSection}>
        <GradientButton
          title={uploading ? "Se încarcă..." : "📷 Upload Photo Șantier"}
          onPress={handleUploadPhoto}
          disabled={uploading}
          variant="secondary"
          size="large"
          style={styles.uploadButton}
        />
        <Text style={styles.uploadSubtext}>AI va analiza automat progresul</Text>
      </View>

      {/* AI Insights */}
      <View style={styles.insightsCard}>
        <View style={styles.insightsHeader}>
          <Text style={styles.insightsIcon}>🤖</Text>
          <Text style={styles.insightsTitle}>AI Analysis</Text>
        </View>
        <Text style={styles.insightsText}>
          ✅ Calitate generală: <Text style={styles.insightsBold}>Excelentă</Text>
        </Text>
        <Text style={styles.insightsText}>
          ⚠️ Atenție: Verifică hidroizolația fundației
        </Text>
        <Text style={styles.insightsText}>
          📊 Progres estimat: În timp (conform planului)
        </Text>
      </View>

      {/* Photo Timeline */}
      {Array.isArray(photos) && photos.length > 0 && (
        <View style={styles.timelineSection}>
          <Text style={styles.sectionTitle}>Timeline Foto</Text>
          <View style={styles.photoGrid}>
            {photos.map((photo, index) => (
              <TouchableOpacity key={photo.id || index} style={styles.photoCard} activeOpacity={0.8}>
                <View style={styles.photoPlaceholder}>
                  <Text style={styles.photoIcon}>📸</Text>
                  <Text style={styles.photoText}>Tap to view</Text>
                </View>
                
                <View style={styles.photoInfo}>
                  <View style={styles.photoHeader}>
                    <Text style={styles.photoPhase}>{photo.phase}</Text>
                    <View style={[styles.scoreBadge, { backgroundColor: photo.aiScore >= 90 ? '#10B981' : '#F59E0B' }]}>
                      <Text style={styles.scoreText}>AI: {photo.aiScore}</Text>
                    </View>
                  </View>
                  <Text style={styles.photoDate}>{photo.date}</Text>
                  <Text style={styles.photoNotes}>{photo.notes}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* QR Code Section */}
      <View style={styles.qrSection}>
        <Text style={styles.sectionTitle}>QR Code Șantier</Text>
        <View style={styles.qrCard}>
          <View style={styles.qrPlaceholder}>
            <Text style={styles.qrIcon}>⬜</Text>
            <Text style={styles.qrText}>Scanează pentru acces complet</Text>
          </View>
          <TouchableOpacity style={styles.downloadButton}>
            <Text style={styles.downloadText}>⬇️ Descarcă QR</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.xl,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.lg,
  },
  
  // Progress Section
  progressSection: {
    marginBottom: theme.spacing.xl,
  },
  progressCard: {
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  progressGradient: {
    padding: theme.spacing.xl,
  },
  progressContent: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  progressValue: {
    fontSize: 48,
    fontWeight: '800',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.xs,
  },
  progressLabel: {
    fontSize: theme.typography.sizes.base,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },
  progressStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.3)',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255,255,255,0.8)',
  },
  statDivider: {
    width: 1,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  
  // Upload Section
  uploadSection: {
    marginBottom: theme.spacing.xl,
    alignItems: 'center',
  },
  uploadButton: {
    marginBottom: theme.spacing.sm,
  },
  uploadSubtext: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    textAlign: 'center',
  },
  
  // AI Insights
  insightsCard: {
    backgroundColor: theme.colors.secondary[50],
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.secondary[500],
  },
  insightsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  insightsIcon: {
    fontSize: 24,
    marginRight: theme.spacing.sm,
  },
  insightsTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.secondary[900],
  },
  insightsText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.secondary[800],
    marginBottom: theme.spacing.xs,
    lineHeight: theme.typography.lineHeights.relaxed * theme.typography.sizes.sm,
  },
  insightsBold: {
    fontWeight: '700',
  },
  
  // Photo Timeline
  timelineSection: {
    marginBottom: theme.spacing.xl,
  },
  photoGrid: {
    gap: theme.spacing.md,
  },
  photoCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.sm,
  },
  photoPlaceholder: {
    height: 200,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoIcon: {
    fontSize: 48,
    marginBottom: theme.spacing.sm,
  },
  photoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.tertiary,
  },
  photoInfo: {
    padding: theme.spacing.lg,
  },
  photoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  photoPhase: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  scoreBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  scoreText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  photoDate: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    marginBottom: theme.spacing.xs,
  },
  photoNotes: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.tertiary,
  },
  
  // QR Section
  qrSection: {},
  qrCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    alignItems: 'center',
    ...theme.shadows.sm,
  },
  qrPlaceholder: {
    width: 200,
    height: 200,
    backgroundColor: theme.colors.gray[100],
    borderRadius: theme.borderRadius.lg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  qrIcon: {
    fontSize: 80,
  },
  qrText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.tertiary,
    marginTop: theme.spacing.sm,
  },
  downloadButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
  },
  downloadText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
  },
});
