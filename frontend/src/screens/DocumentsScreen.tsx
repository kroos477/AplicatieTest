import React, { useState } from 'react';
import { View, StyleSheet, Modal } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ThemedText } from '@/components/themed-text';
import DocumentStatusTracker from '@/src/components/documents/DocumentStatusTracker';
import DocumentRequestForm from '@/src/components/documents/DocumentRequestForm';
import Button from '@/src/components/common/Button';
import { theme } from '@/src/theme';

export default function DocumentsScreen() {
  const { projectId } = useLocalSearchParams();
  const [showRequestForm, setShowRequestForm] = useState(false);

  const handleDocumentPress = (documentId: string) => {
    // Implementare pentru vizualizarea detaliilor documentului
  };

  const handleRequestSuccess = () => {
    setShowRequestForm(false);
    // Aici ar trebui să reîmprospătăm lista de documente
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Documente Proiect</ThemedText>
        <Button
          title="Solicită Document"
          onPress={() => setShowRequestForm(true)}
          style={styles.requestButton}
        />
      </View>

      <DocumentStatusTracker
        projectId={projectId as string}
        onDocumentPress={handleDocumentPress}
      />

      <Modal
        visible={showRequestForm}
        animationType="slide"
        onRequestClose={() => setShowRequestForm(false)}
      >
        <DocumentRequestForm
          projectId={projectId as string}
          onSuccess={handleRequestSuccess}
          onCancel={() => setShowRequestForm(false)}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.gray[200],
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
  requestButton: {
    minWidth: 150,
  },
});