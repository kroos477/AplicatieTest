import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { theme } from '@/src/theme';
import { Ionicons } from '@expo/vector-icons';

interface Document {
  id: string;
  name: string;
  type: 'contract' | 'permit' | 'authorization' | 'technical';
  status: 'draft' | 'pending_signature' | 'signed' | 'expired' | 'active';
  expiryDate?: string;
  lastModified: string;
}

interface DocumentsOverviewProps {
  documents: Document[];
  onViewDocument: (documentId: string) => void;
  onSignDocument?: (documentId: string) => void;
  onCreateDocument?: () => void;
}

export default function DocumentsOverview({
  documents,
  onViewDocument,
  onSignDocument,
  onCreateDocument
}: DocumentsOverviewProps) {
  const getStatusColor = (status: Document['status']) => {
    switch (status) {
      case 'draft':
        return theme.colors.gray[500];
      case 'pending_signature':
        return theme.colors.orange[500];
      case 'signed':
        return theme.colors.green[500];
      case 'expired':
        return theme.colors.red[500];
      case 'active':
        return theme.colors.blue[500];
      default:
        return theme.colors.gray[500];
    }
  };

  const getStatusText = (status: Document['status']) => {
    switch (status) {
      case 'draft':
        return 'Ciornă';
      case 'pending_signature':
        return 'Așteaptă Semnătură';
      case 'signed':
        return 'Semnat';
      case 'expired':
        return 'Expirat';
      case 'active':
        return 'Activ';
      default:
        return status;
    }
  };

  const getDocumentIcon = (type: Document['type']) => {
    switch (type) {
      case 'contract':
        return 'document-text';
      case 'permit':
        return 'shield-checkmark';
      case 'authorization':
        return 'key';
      case 'technical':
        return 'construct';
      default:
        return 'document';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Documente Proiect</ThemedText>
        {onCreateDocument && (
          <TouchableOpacity 
            style={styles.createButton}
            onPress={onCreateDocument}
          >
            <Ionicons name="add" size={20} color={theme.colors.primary[600]} />
            <ThemedText style={styles.createButtonText}>Nou</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.documentsList}>
        {documents.map((doc) => (
          <TouchableOpacity
            key={doc.id}
            style={styles.documentItem}
            onPress={() => onViewDocument(doc.id)}
          >
            <View style={styles.documentIcon}>
              <Ionicons
                name={getDocumentIcon(doc.type)}
                size={24}
                color={theme.colors.gray[600]}
              />
            </View>
            
            <View style={styles.documentInfo}>
              <ThemedText style={styles.documentName}>{doc.name}</ThemedText>
              <ThemedText style={styles.documentDate}>
                Modificat: {new Date(doc.lastModified).toLocaleDateString('ro-RO')}
              </ThemedText>
            </View>

            <View style={styles.documentStatus}>
              <View style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(doc.status) + '20' }
              ]}>
                <ThemedText style={[
                  styles.statusText,
                  { color: getStatusColor(doc.status) }
                ]}>
                  {getStatusText(doc.status)}
                </ThemedText>
              </View>
              
              {doc.status === 'pending_signature' && onSignDocument && (
                <TouchableOpacity
                  style={styles.signButton}
                  onPress={() => onSignDocument(doc.id)}
                >
                  <Ionicons name="pencil" size={16} color={theme.colors.primary[600]} />
                  <ThemedText style={styles.signButtonText}>Semnează</ThemedText>
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  createButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.primary[600],
    marginLeft: 4,
  },
  documentsList: {
    maxHeight: 400,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  documentIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  documentDate: {
    fontSize: 12,
    color: theme.colors.gray[600],
  },
  documentStatus: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  signButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 4,
  },
  signButtonText: {
    fontSize: 12,
    color: theme.colors.primary[600],
    marginLeft: 4,
  },
});