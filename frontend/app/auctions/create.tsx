import React, { useState } from 'react';
import { View, ScrollView, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { contractorService } from '@/src/services/contractorService';
import { Text } from '@/components/themed-text';

export default function CreateAuctionScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    projectTitle: '',
    description: '',
    budget: {
      min: '',
      max: '',
      currency: 'RON'
    },
    deadline: '',
    requirements: [],
    documents: [],
    scope: {
      type: '',
      size: '',
      location: ''
    }
  });

  const [requirement, setRequirement] = useState('');

  const addRequirement = () => {
    if (!requirement.trim()) return;
    
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, requirement.trim()]
    }));
    setRequirement('');
  };

  const removeRequirement = (index) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);

      if (!formData.projectTitle || !formData.description || !formData.budget.min) {
        Alert.alert('Error', 'Completați toate câmpurile obligatorii');
        return;
      }

      const response = await contractorService.createAuction(formData);

      if (response.success) {
        Alert.alert(
          'Success',
          'Licitația a fost creată cu succes',
          [{ text: 'OK', onPress: () => router.push('/auctions') }]
        );
      } else {
        Alert.alert('Error', response.error || 'Eroare la crearea licitației');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'A apărut o eroare');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Detalii Proiect</Text>
        
        <Text style={styles.label}>Titlu Proiect *</Text>
        <TextInput
          style={styles.input}
          value={formData.projectTitle}
          onChangeText={value => setFormData(prev => ({ ...prev, projectTitle: value }))}
          placeholder="ex: Construcție Casa P+1"
        />

        <Text style={styles.label}>Descriere *</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={formData.description}
          onChangeText={value => setFormData(prev => ({ ...prev, description: value }))}
          placeholder="Descrieți detaliat proiectul..."
          multiline
          numberOfLines={4}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Buget și Termen</Text>
        
        <View style={styles.budgetContainer}>
          <View style={styles.budgetInput}>
            <Text style={styles.label}>Buget Minim *</Text>
            <TextInput
              style={styles.input}
              value={formData.budget.min}
              onChangeText={value => setFormData(prev => ({
                ...prev,
                budget: { ...prev.budget, min: value }
              }))}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>

          <View style={styles.budgetInput}>
            <Text style={styles.label}>Buget Maxim</Text>
            <TextInput
              style={styles.input}
              value={formData.budget.max}
              onChangeText={value => setFormData(prev => ({
                ...prev,
                budget: { ...prev.budget, max: value }
              }))}
              keyboardType="numeric"
              placeholder="0"
            />
          </View>
        </View>

        <Text style={styles.label}>Termen Limită *</Text>
        <TextInput
          style={styles.input}
          value={formData.deadline}
          onChangeText={value => setFormData(prev => ({ ...prev, deadline: value }))}
          placeholder="YYYY-MM-DD"
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Cerințe și Specificații</Text>

        <View style={styles.requirementInput}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={requirement}
            onChangeText={setRequirement}
            placeholder="Adăugați o cerință..."
          />
          <TouchableOpacity 
            style={styles.addButton}
            onPress={addRequirement}
          >
            <Text style={styles.addButtonText}>+</Text>
          </TouchableOpacity>
        </View>

        {formData.requirements.map((req, index) => (
          <View key={index} style={styles.requirementTag}>
            <Text style={styles.requirementText}>{req}</Text>
            <TouchableOpacity
              onPress={() => removeRequirement(index)}
              style={styles.removeButton}
            >
              <Text style={styles.removeButtonText}>×</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Detalii Amplasament</Text>
        
        <Text style={styles.label}>Tip Construcție</Text>
        <TextInput
          style={styles.input}
          value={formData.scope.type}
          onChangeText={value => setFormData(prev => ({
            ...prev,
            scope: { ...prev.scope, type: value }
          }))}
          placeholder="ex: Rezidențial, Industrial"
        />

        <Text style={styles.label}>Suprafață (m²)</Text>
        <TextInput
          style={styles.input}
          value={formData.scope.size}
          onChangeText={value => setFormData(prev => ({
            ...prev,
            scope: { ...prev.scope, size: value }
          }))}
          keyboardType="numeric"
          placeholder="ex: 150"
        />

        <Text style={styles.label}>Locație</Text>
        <TextInput
          style={styles.input}
          value={formData.scope.location}
          onChangeText={value => setFormData(prev => ({
            ...prev,
            scope: { ...prev.scope, location: value }
          }))}
          placeholder="ex: București, Sector 1"
        />
      </View>

      <TouchableOpacity 
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}
      >
        <Text style={styles.submitButtonText}>
          {loading ? 'Se creează...' : 'Crează Licitație'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    marginTop: 20,
    padding: 20,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  budgetContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  budgetInput: {
    flex: 1,
  },
  requirementInput: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: '#007AFF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  requirementTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  requirementText: {
    flex: 1,
    color: '#1976D2',
  },
  removeButton: {
    marginLeft: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#1976D2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: '#fff',
    fontSize: 16,
    lineHeight: 20,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    margin: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});