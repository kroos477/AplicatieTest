import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { companiesService } from '@/src/services/companiesService';

export default function CompanyDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const [loading, setLoading] = useState(true);
  const [company, setCompany] = useState<any>(null);

  useEffect(() => {
    loadCompanyDetails();
  }, [id]);

  const loadCompanyDetails = async () => {
    try {
      const response = await companiesService.getCompany(id as string);
      setCompany(response.data);
    } catch (error) {
      console.error('Eroare încărcare companie:', error);
      Alert.alert('Eroare', 'Nu s-a putut încărca compania');
    } finally {
      setLoading(false);
    }
  };

  const handleCall = () => {
    if (company?.contact?.phone) {
      Linking.openURL(`tel:${company.contact.phone}`);
    }
  };

  const handleEmail = () => {
    if (company?.contact?.email) {
      Linking.openURL(`mailto:${company.contact.email}`);
    }
  };

  const handleWebsite = () => {
    if (company?.contact?.website) {
      Linking.openURL(`https://${company.contact.website}`);
    }
  };

  const handleRequestQuote = () => {
    Alert.alert(
      'Solicită Ofertă',
      'Pentru a solicita o ofertă, trebuie să ai un proiect activ.',
      [
        { text: 'Anulează', style: 'cancel' },
        {
          text: 'Mergi la Proiecte',
          onPress: () => router.push('/(tabs)/projects'),
        },
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#10B981" />
          <Text style={styles.loadingText}>Se încarcă...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!company) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Companie negăsită</Text>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backButtonText}>← Înapoi</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.headerButton}>
          <Text style={styles.headerButtonText}>← Înapoi</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Company Header */}
        <LinearGradient colors={['#10B981', '#059669']} style={styles.companyHeader}>
          <View style={styles.companyAvatar}>
            <Text style={styles.companyAvatarText}>
              {company.name.substring(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.companyName}>{company.name}</Text>
          <View style={styles.companyRating}>
            <Text style={styles.ratingValue}>⭐ {company.rating.average.toFixed(1)}</Text>
            <Text style={styles.ratingCount}>({company.rating.count} recenzii)</Text>
          </View>
          {company.verified && (
            <View style={styles.verifiedBadge}>
              <Text style={styles.verifiedText}>✓ Companie Verificată</Text>
            </View>
          )}
        </LinearGradient>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{company.stats.projectsCompleted}</Text>
            <Text style={styles.statLabel}>Proiecte</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{company.profile.yearsExperience}</Text>
            <Text style={styles.statLabel}>Ani experiență</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>~{company.stats.responseTime}h</Text>
            <Text style={styles.statLabel}>Răspuns</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>{company.stats.onTimeRate}%</Text>
            <Text style={styles.statLabel}>La timp</Text>
          </View>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📋 Despre companie</Text>
          <Text style={styles.description}>{company.profile.description}</Text>
        </View>

        {/* Specialties */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎯 Specializări</Text>
          <View style={styles.specialtiesContainer}>
            {company.profile.specialties.map((specialty: string, index: number) => (
              <View key={index} style={styles.specialtyTag}>
                <Text style={styles.specialtyText}>{specialty}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Location */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Locație</Text>
          <Text style={styles.locationText}>
            {company.location.city}, {company.location.county}
          </Text>
          <Text style={styles.locationRadius}>
            Acoperire: {company.location.radius} km în jur
          </Text>
        </View>

        {/* Pricing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💰 Prețuri</Text>
          <View style={styles.pricingCard}>
            <View style={styles.pricingItem}>
              <Text style={styles.pricingLabel}>Tarif orar:</Text>
              <Text style={styles.pricingValue}>{company.pricing.hourlyRate} RON/oră</Text>
            </View>
            <View style={styles.pricingItem}>
              <Text style={styles.pricingLabel}>Proiect minim:</Text>
              <Text style={styles.pricingValue}>
                {company.pricing.minProject.toLocaleString('ro-RO')} EUR
              </Text>
            </View>
          </View>
        </View>

        {/* Contact Actions */}
        <View style={styles.contactActions}>
          {company.contact.phone && (
            <TouchableOpacity style={styles.contactButton} onPress={handleCall}>
              <Text style={styles.contactButtonText}>📞 Sună</Text>
            </TouchableOpacity>
          )}
          {company.contact.email && (
            <TouchableOpacity style={styles.contactButton} onPress={handleEmail}>
              <Text style={styles.contactButtonText}>📧 Email</Text>
            </TouchableOpacity>
          )}
          {company.contact.website && (
            <TouchableOpacity style={styles.contactButton} onPress={handleWebsite}>
              <Text style={styles.contactButtonText}>🌐 Website</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomCTA}>
        <TouchableOpacity style={styles.ctaButton} onPress={handleRequestQuote}>
          <LinearGradient colors={['#10B981', '#059669']} style={styles.ctaGradient}>
            <Text style={styles.ctaText}>📊 Solicită Ofertă</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 18,
    color: '#EF4444',
    marginBottom: 24,
  },
  backButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#10B981',
    borderRadius: 12,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerButton: {
    padding: 8,
  },
  headerButtonText: {
    fontSize: 16,
    color: '#10B981',
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  companyHeader: {
    alignItems: 'center',
    padding: 32,
  },
  companyAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  companyAvatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  companyName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  companyRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ratingValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  ratingCount: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  verifiedBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 12,
  },
  verifiedText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#6B7280',
  },
  section: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  description: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  specialtyTag: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  specialtyText: {
    fontSize: 13,
    color: '#059669',
    fontWeight: '600',
  },
  locationText: {
    fontSize: 15,
    color: '#1F2937',
    fontWeight: '600',
    marginBottom: 4,
  },
  locationRadius: {
    fontSize: 13,
    color: '#6B7280',
  },
  pricingCard: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  pricingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  pricingLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  pricingValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  contactActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  contactButton: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  bottomCTA: {
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  ctaButton: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  ctaGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});