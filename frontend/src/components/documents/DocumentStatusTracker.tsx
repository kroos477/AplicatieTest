import React, { useState, useEffect } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { eGuvService } from '@/src/services/eGuvService';
import { theme } from '@/src/theme';

interface DocumentStatusTrackerProps {
  projectId?: string;
  onDocumentPress?: (documentId: string) => void;
}

interface Document {
  id: string;
  type: string;
  status: string;
  submissionDate: string;
  estimatedCompletionDate?: string;
  lastUpdate: string;
  comments?: string[];
}

export default function DocumentStatusTracker({
  projectId,
  onDocumentPress
}: DocumentStatusTrackerProps) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (projectId) {
      loadDocuments();
    } else {
      setLoading(false);
    }
  }, [projectId]);

  const loadDocuments = async () => {
    if (!projectId) {
      setError('ID proiect lipsă');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // For now, set mock data until the service is properly implemented
      const documentsData: Document[] = [
        {
          id: 'doc1',
          type: 'Certificat Urbanism',
          status: 'pending',
          submissionDate: new Date().toISOString(),
          lastUpdate: new Date().toISOString(),
          comments: ['Document în curs de procesare']
        },
        {
          id: 'doc2',
          type: 'Autorizație Construcție',
          status: 'approved',
          submissionDate: new Date().toISOString(),
          lastUpdate: new Date().toISOString(),
          comments: ['Document aprobat']
        }
      ];

      setDocuments(documentsData);
    } catch (err) {
      setError('Nu s-au putut încărca documentele');
      console.error('Error loading documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadDocuments();
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return {
          bg: theme.colors.secondary[100],
          text: theme.colors.secondary[800]
        };
      case 'approved':
        return {
          bg: theme.colors.primary[100],
          text: theme.colors.primary[800]
        };
      case 'rejected':
        return {
          bg: theme.colors.error[100],
          text: theme.colors.error[800]
        };
      case 'reviewing':
        return {
          bg: theme.colors.info[100],
          text: theme.colors.info[800]
        };
      default:
        return {
          bg: theme.colors.gray[100],
          text: theme.colors.gray[800]
        };
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'time-outline';
      case 'approved':
        return 'checkmark-circle-outline';
      case 'rejected':
        return 'close-circle-outline';
      case 'reviewing':
        return 'search-outline';
      default:
        return 'help-circle-outline';
    }
  };

  const getStatusText = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'În așteptare';
      case 'approved':
        return 'Aprobat';
      case 'rejected':
        return 'Respins';
      case 'reviewing':
        return 'În revizuire';
      default:
        return status;
    }
  };

  const renderDocumentItem = ({ item }: { item: Document }) => (
    <TouchableOpacity
      style={styles.documentItem}
      onPress={() => onDocumentPress?.(item.id)}
    >
      <View style={styles.documentHeader}>
        <View style={styles.documentType}>
          <Ionicons 
            name="document-text-outline" 
            size={20} 
            color={theme.colors.gray[600]} 
          />
          <ThemedText style={styles.documentTitle}>{item.type}</ThemedText>
        </View>
        <View style={[
          styles.statusBadge,
          { backgroundColor: getStatusColor(item.status).bg }
        ]}>
          <ThemedText style={[
            styles.statusText,
            { color: getStatusColor(item.status).text }
          ]}>
            {getStatusText(item.status)}
          </ThemedText>
        </View>
      </View>

      <View style={styles.documentDetails}>
        <View style={styles.detailRow}>
          <ThemedText style={styles.detailLabel}>Data depunerii</ThemedText>
          <ThemedText style={styles.detailValue}>
            {new Date(item.submissionDate).toLocaleDateString('ro-RO')}
          </ThemedText>
        </View>
        {item.estimatedCompletionDate && (
          <View style={styles.detailRow}>
            <ThemedText style={styles.detailLabel}>Data estimată finalizare</ThemedText>
            <ThemedText style={styles.detailValue}>
              {new Date(item.estimatedCompletionDate).toLocaleDateString('ro-RO')}
            </ThemedText>
          </View>
        )}
        <View style={styles.detailRow}>
          <ThemedText style={styles.detailLabel}>Ultima actualizare</ThemedText>
          <ThemedText style={styles.detailValue}>
            {new Date(item.lastUpdate).toLocaleDateString('ro-RO')}
          </ThemedText>
        </View>
      </View>

      {item.comments && item.comments.length > 0 && (
        <View style={styles.commentsSection}>
          <ThemedText style={styles.commentsTitle}>Comentarii</ThemedText>
          {item.comments.map((comment, index) => (
            <ThemedText key={index} style={styles.commentText}>
              {comment}
            </ThemedText>
          ))}
        </View>
      )}

      <View style={styles.actionRow}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => onDocumentPress?.(item.id)}
        >
          <ThemedText style={styles.actionButtonText}>Vezi detalii</ThemedText>
          <Ionicons 
            name="chevron-forward" 
            size={16} 
            color={theme.colors.primary[600]} 
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading && !documents.length) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={theme.colors.primary[600]} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.errorText}>{error}</ThemedText>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.listContent}
      data={documents}
      renderItem={renderDocumentItem}
      keyExtractor={item => item.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      }
      ListEmptyComponent={() => (
        <View style={styles.emptyState}>
          <ThemedText style={styles.emptyStateText}>
            Nu există documente pentru acest proiect
          </ThemedText>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  listContent: {
    padding: 16,
    gap: 16,
  },
  documentItem: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  documentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  documentType: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  documentTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  documentDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: theme.colors.gray[600],
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  commentsSection: {
    marginTop: 8,
    padding: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
  },
  commentsTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  commentText: {
    fontSize: 14,
    color: theme.colors.gray[700],
    marginBottom: 4,
  },
  actionRow: {
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[600],
  },
  emptyState: {
    alignItems: 'center',
    padding: 24,
  },
  emptyStateText: {
    fontSize: 16,
    color: theme.colors.gray[600],
  },
  errorText: {
    color: theme.colors.error[500],
    fontSize: 16,
    textAlign: 'center',
    margin: 16,
  },
});
