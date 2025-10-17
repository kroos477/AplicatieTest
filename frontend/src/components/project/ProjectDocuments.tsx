import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as DocumentPicker from 'expo-document-picker';
import { theme } from '@/src/theme';
import { projectService } from '@/src/services/projectService';
import GradientButton from '@/src/components/common/GradientButton';
import { haptics } from '@/src/utils/haptics';

interface Props {
  project: any;
}

export default function ProjectDocuments({ project }: Props) {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadDocuments();
  }, [project._id]);

  const loadDocuments = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProjectDocuments(project._id);
      setDocuments(response.data || []);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddDocument = async () => {
    try {
      await haptics.medium();

      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        multiple: false,
      });

      if (result.canceled) return;

      setUploading(true);
      const file = result.assets[0];

      const formData = new FormData();
      formData.append('document', {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || 'application/octet-stream',
      } as any);
      formData.append('type', 'general');
      formData.append('name', file.name);

      await projectService.uploadDocument(project._id, formData);
      Alert.alert('✅ Succes', 'Document încărcat cu succes');
      loadDocuments();
    } catch (error: any) {
      Alert.alert('❌ Eroare', error.message || 'Nu s-a putut încărca documentul');
    } finally {
      setUploading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return theme.colors.success;
      case 'pending': return theme.colors.warning;
      case 'rejected': return theme.colors.error;
      default: return theme.colors.gray[500];
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'approved': return 'Aprobat';
      case 'pending': return 'În așteptare';
      case 'rejected': return 'Respins';
      default: return 'Necunoscut';
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Documente Proiect</Text>
        <GradientButton
          title={uploading ? "Se încarcă..." : "+ Adaugă"}
          onPress={handleAddDocument}
          disabled={uploading}
          leftIcon={uploading ? "⏳" : "📄"}
          size="medium"
        />
      </View>

      {!documents || documents.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>📄</Text>
          <Text style={styles.emptyTitle}>Niciun document</Text>
          <Text style={styles.emptyText}>Adaugă documentele proiectului</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {Array.isArray(documents) && documents.map((item, index) => (
            <TouchableOpacity key={item._id || item.id || index} style={styles.documentCard} activeOpacity={0.8}>
              <View style={styles.documentIcon}>
                <LinearGradient
                  colors={[theme.colors.primary[400], theme.colors.primary[600]]}
                  style={styles.iconGradient}
                >
                  <Text style={styles.iconText}>📄</Text>
                </LinearGradient>
              </View>
              
              <View style={styles.documentInfo}>
                <Text style={styles.documentName}>{item.name}</Text>
                <Text style={styles.documentType}>{item.type}</Text>
                <Text style={styles.documentDate}>Data: {item.date}</Text>
              </View>
              
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                  {getStatusLabel(item.status)}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  addButton: {
    backgroundColor: theme.colors.primary[500],
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  addButtonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
  },
  list: {
    gap: theme.spacing.md,
  },
  documentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    ...theme.shadows.sm,
  },
  documentIcon: {
    marginRight: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
  },
  iconGradient: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 24,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  documentType: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
    marginBottom: 2,
  },
  documentDate: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.tertiary,
  },
  statusBadge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.full,
  },
  statusText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '600',
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing['5xl'],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.xl,
  },
  emptyTitle: {
    fontSize: theme.typography.sizes.xl,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  emptyText: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
  },
});
