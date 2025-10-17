import React, { useState, useEffect } from 'react';
import { View, ScrollView, StyleSheet, Alert, TextInput } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Input from '@/src/components/common/Input';
import Button from '@/src/components/common/Button';
import { ThemedText } from '@/components/themed-text';
import { contractorService } from '@/src/services/contractorService';
import DateTimePicker from '@react-native-community/datetimepicker';

interface Project {
  projectTitle: string;
  // Add other project properties as needed
}

export default function SubmitBidScreen() {
  const { projectId } = useLocalSearchParams();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState<Project | null>(null);
  
  const [formData, setFormData] = useState({
    amount: '',
    timeline: {
      start: new Date(),
      end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
    },
    team: '',
    methodology: '',
    materials: '',
    warranty: '',
  });

  useEffect(() => {
    loadProjectDetails();
  }, [projectId]);

  const loadProjectDetails = async () => {
    try {
      const response = await contractorService.getAuctionDetails(projectId as string);
      setProject(response.data);
    } catch (error) {
      console.error('Error loading project details:', error);
      Alert.alert('Error', 'Nu s-au putut încărca detaliile proiectului');
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await contractorService.submitBid(projectId as string, {
        ...formData,
        amount: parseFloat(formData.amount),
        team: formData.team.split(',').map(member => member.trim()),
      });

      Alert.alert(
        'Succes',
        'Oferta dvs. a fost înregistrată cu succes',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (error) {
      console.error('Error submitting bid:', error);
      Alert.alert('Error', 'Nu s-a putut înregistra oferta. Vă rugăm încercați din nou.');
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    if (!formData.amount || isNaN(parseFloat(formData.amount))) {
      Alert.alert('Error', 'Vă rugăm introduceți o sumă validă');
      return false;
    }
    if (!formData.team) {
      Alert.alert('Error', 'Vă rugăm specificați membrii echipei');
      return false;
    }
    if (!formData.methodology) {
      Alert.alert('Error', 'Vă rugăm descrieți metodologia de lucru');
      return false;
    }
    return true;
  };

  if (!project) {
    return (
      <View style={styles.container}>
        <ThemedText style={styles.loadingText}>Se încarcă...</ThemedText>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Depunere Ofertă</ThemedText>
        <ThemedText style={styles.projectTitle}>{project.projectTitle}</ThemedText>
      </View>

      <View style={styles.form}>
        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Suma Ofertată (RON)</ThemedText>
          <TextInput
            style={styles.input}
            keyboardType="numeric"
            value={formData.amount}
            onChangeText={(text) => setFormData(prev => ({ ...prev, amount: text }))}
            placeholder="Introduceți suma în RON"
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Data Începerii</ThemedText>
          <DateTimePicker
            value={formData.timeline.start}
            mode="date"
            onChange={(event: any, date?: Date) => {
              if (date) {
                setFormData(prev => ({
                  ...prev,
                  timeline: { ...prev.timeline, start: date }
                }));
              }
            }}
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Data Finalizării</ThemedText>
          <DateTimePicker
            value={formData.timeline.end}
            mode="date"
            minimumDate={formData.timeline.start}
            onChange={(event: any, date?: Date) => {
              if (date) {
                setFormData(prev => ({
                  ...prev,
                  timeline: { ...prev.timeline, end: date }
                }));
              }
            }}
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Echipa de Lucru</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.team}
            onChangeText={(text) => setFormData(prev => ({ ...prev, team: text }))}
            placeholder="Nume membri echipă, separați prin virgulă"
            multiline
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Metodologie de Lucru</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.methodology}
            onChangeText={(text) => setFormData(prev => ({ ...prev, methodology: text }))}
            placeholder="Descrieți metodologia de lucru propusă"
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Materiale Propuse</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.materials}
            onChangeText={(text) => setFormData(prev => ({ ...prev, materials: text }))}
            placeholder="Descrieți materialele ce vor fi folosite"
            multiline
            numberOfLines={4}
          />
        </View>

        <View style={styles.formGroup}>
          <ThemedText style={styles.label}>Garanție Oferită</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.warranty}
            onChangeText={(text) => setFormData(prev => ({ ...prev, warranty: text }))}
            placeholder="Specificați perioada și condițiile de garanție"
          />
        </View>

        <Button
          title={loading ? 'Se procesează...' : 'Trimite Oferta'}
          onPress={handleSubmit}
          disabled={loading}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  projectTitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    marginTop: 20,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  loadingText: {
    textAlign: 'center',
    marginTop: 20,
    color: '#666',
  },
});
