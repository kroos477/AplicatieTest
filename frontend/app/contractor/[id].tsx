import React, { useState, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { contractorService } from '@/src/services/contractorService';
import { Text } from '@/components/themed-text';

export default function ContractorDetailScreen() {
  const { id } = useLocalSearchParams();
  const [contractor, setContractor] = useState(null);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContractorData();
  }, [id]);

  const loadContractorData = async () => {
    try {
      const [contractorData, evaluationsData] = await Promise.all([
        contractorService.getContractor(id as string),
        contractorService.getContractorEvaluations(id as string)
      ]);

      setContractor(contractorData.data);
      setEvaluations(evaluationsData.data);
    } catch (error) {
      console.error('Error loading contractor:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  if (!contractor) {
    return (
      <View style={styles.container}>
        <Text>Contractor not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{contractor.name}</Text>
        <View style={styles.ratingContainer}>
          <Text style={styles.rating}>{contractor.rating}</Text>
          <Text style={styles.ratingLabel}>/5</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Specializări</Text>
        <View style={styles.specialtiesContainer}>
          {contractor.specialties.map((specialty, index) => (
            <View key={index} style={styles.specialtyTag}>
              <Text style={styles.specialtyText}>{specialty}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experiență</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{contractor.completedProjects}</Text>
            <Text style={styles.statLabel}>Proiecte Finalizate</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{contractor.yearsActive}</Text>
            <Text style={styles.statLabel}>Ani Experiență</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Evaluări</Text>
        {evaluations.map((evaluation, index) => (
          <View key={index} style={styles.evaluationCard}>
            <View style={styles.evaluationHeader}>
              <Text style={styles.evaluationProject}>{evaluation.projectTitle}</Text>
              <Text style={styles.evaluationDate}>
                {new Date(evaluation.submittedAt).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.ratingsContainer}>
              {Object.entries(evaluation.ratings).map(([category, rating]) => (
                <View key={category} style={styles.ratingItem}>
                  <Text style={styles.ratingCategory}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </Text>
                  <Text style={styles.ratingValue}>{rating}/5</Text>
                </View>
              ))}
            </View>
            {evaluation.comments && (
              <Text style={styles.evaluationComments}>{evaluation.comments}</Text>
            )}
          </View>
        ))}
      </View>

      <TouchableOpacity 
        style={styles.contactButton}
        onPress={() => {/* TODO: Implement contact action */}}
      >
        <Text style={styles.contactButtonText}>Contactează Constructor</Text>
      </TouchableOpacity>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  rating: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  ratingLabel: {
    fontSize: 16,
    color: '#666',
    marginLeft: 2,
  },
  section: {
    marginTop: 20,
    padding: 20,
    backgroundColor: '#fff',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  specialtyTag: {
    backgroundColor: '#E1F5FE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  specialtyText: {
    color: '#0288D1',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  evaluationCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  evaluationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  evaluationProject: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  evaluationDate: {
    color: '#666',
  },
  ratingsContainer: {
    marginBottom: 12,
  },
  ratingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  ratingCategory: {
    color: '#666',
  },
  ratingValue: {
    fontWeight: 'bold',
  },
  evaluationComments: {
    color: '#444',
    fontStyle: 'italic',
  },
  contactButton: {
    backgroundColor: '#007AFF',
    margin: 20,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  contactButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});