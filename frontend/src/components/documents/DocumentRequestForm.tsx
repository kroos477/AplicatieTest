import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Alert } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import Input from '@/src/components/common/Input';
import Button from '@/src/components/common/Button';
import { eGuvService } from '@/src/services/eGuvService';

interface DocumentRequestFormProps {
  projectId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export default function DocumentRequestForm({
  projectId,
  onSuccess,
  onCancel
}: DocumentRequestFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    documentType: 'urbanCertificate',
    county: '',
    city: '',
    purposeDescription: '',
    contactDetails: {
      email: '',
      phone: ''
    }
  });

  const handleSubmit = async () => {
    try {
      setLoading(true);

      // Validăm datele
      if (!formData.county || !formData.city || !formData.purposeDescription) {
        Alert.alert('Eroare', 'Vă rugăm completați toate câmpurile obligatorii');
        return;
      }

      // Trimitem cererea
      await eGuvService.requestDocument({
        ...formData,
        attachments: [] // Aici ar trebui să permitem încărcarea de fișiere
      });

      Alert.alert(
        'Succes',
        'Cererea dumneavoastră a fost înregistrată cu succes',
        [{ text: 'OK', onPress: onSuccess }]
      );
    } catch (error) {
      Alert.alert(
        'Eroare',
        'Nu s-a putut procesa cererea. Vă rugăm încercați din nou.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Solicitare Document</ThemedText>
        <ThemedText style={styles.subtitle}>
          Completați formularul pentru a solicita documentele necesare
        </ThemedText>
      </View>

      <View style={styles.form}>
        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Tip Document</ThemedText>
          <View style={styles.select}>
            <Button
              title="Certificat Urbanism"
              variant={formData.documentType === 'urbanCertificate' ? 'primary' : 'outline'}
              onPress={() => setFormData(prev => ({
                ...prev,
                documentType: 'urbanCertificate'
              }))}
            />
            <Button
              title="Autorizație Construcție"
              variant={formData.documentType === 'constructionPermit' ? 'primary' : 'outline'}
              onPress={() => setFormData(prev => ({
                ...prev,
                documentType: 'constructionPermit'
              }))}
            />
          </View>
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Județ</ThemedText>
          <Input
            value={formData.county}
            onChangeText={(text) => setFormData(prev => ({
              ...prev,
              county: text
            }))}
            placeholder="Introduceți județul"
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Localitate</ThemedText>
          <Input
            value={formData.city}
            onChangeText={(text) => setFormData(prev => ({
              ...prev,
              city: text
            }))}
            placeholder="Introduceți localitatea"
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Scopul Solicitării</ThemedText>
          <Input
            value={formData.purposeDescription}
            onChangeText={(text) => setFormData(prev => ({
              ...prev,
              purposeDescription: text
            }))}
            placeholder="Descrieți scopul solicitării"
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Email Contact</ThemedText>
          <Input
            value={formData.contactDetails.email}
            onChangeText={(text) => setFormData(prev => ({
              ...prev,
              contactDetails: {
                ...prev.contactDetails,
                email: text
              }
            }))}
            placeholder="Introduceți email-ul"
            keyboardType="email-address"
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Telefon Contact</ThemedText>
          <Input
            value={formData.contactDetails.phone}
            onChangeText={(text) => setFormData(prev => ({
              ...prev,
              contactDetails: {
                ...prev.contactDetails,
                phone: text
              }
            }))}
            placeholder="Introduceți numărul de telefon"
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.actions}>
          <Button
            title="Anulează"
            variant="outline"
            onPress={onCancel}
            style={styles.cancelButton}
          />
          <Button
            title={loading ? 'Se procesează...' : 'Trimite Cererea'}
            onPress={handleSubmit}
            disabled={loading}
            style={styles.submitButton}
          />
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  form: {
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  select: {
    flexDirection: 'row',
    gap: 12,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
});