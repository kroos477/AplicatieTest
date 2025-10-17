import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  TextInput,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { companiesService } from '@/src/services/companiesService';
import { contractorService } from '@/src/services/contractorService';
import { theme } from '@/src/theme';

const { width } = Dimensions.get('window');

export default function MarketplaceScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [companies, setCompanies] = useState<any[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [companyTypes, setCompanyTypes] = useState<any[]>([]);
  const [contractors, setContractors] = useState([]);
  const [statistics, setStatistics] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterCompanies();
  }, [searchQuery, selectedType, companies]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [companiesRes, typesRes, contractorsData, marketStats] = await Promise.all([
        companiesService.getCompanies(),
        companiesService.getCompanyTypes(),
        contractorService.listContractors(),
        contractorService.getMarketStatistics(),
      ]);

      setCompanies(companiesRes.data || []);
      setFilteredCompanies(companiesRes.data || []);
      setCompanyTypes([
        { id: 'all', name: 'Toate', icon: '🏢' },
        ...(typesRes.data || []),
      ]);
      setContractors(contractorsData.data || []);
      setStatistics(marketStats.data || null);
    } catch (error: any) {
      console.error('Eroare încărcare date:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const filterCompanies = () => {
    let filtered = [...companies];

    if (searchQuery) {
      filtered = filtered.filter(company =>
        company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.location?.city?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedType !== 'all') {
      // Filter by type when implemented in backend
    }

    setFilteredCompanies(filtered);
  };

  const renderContractor = (contractor) => (
    <TouchableOpacity 
      key={contractor.id}
      style={styles.card}
      onPress={() => router.push(`/contractor/${contractor.id}`)}
    >
      <Text style={styles.title}>{contractor.name}</Text>
      <Text>Rating: {contractor.rating}/5</Text>
      <Text>Specializări: {contractor.specialties.join(', ')}</Text>
      <Text>Proiecte finalizate: {contractor.completedProjects}</Text>
    </TouchableOpacity>
  );

  const renderMarketStatistics = () => {
    if (!statistics) return null;

    return (
      <View style={styles.statsContainer}>
        <Text style={styles.sectionTitle}>Statistici Piață</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{statistics.totalContractors}</Text>
            <Text style={styles.statLabel}>Contractori</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{statistics.avgRating.toFixed(1)}</Text>
            <Text style={styles.statLabel}>Rating Mediu</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{statistics.activeProjects}</Text>
            <Text style={styles.statLabel}>Proiecte Active</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{statistics.competitionLevel}</Text>
            <Text style={styles.statLabel}>Nivel Competiție</Text>
          </View>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Se încarcă firmele...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Modern Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Marketplace</Text>
        <Text style={styles.headerSubtitle}>
          {filteredCompanies.length} {filteredCompanies.length === 1 ? 'firmă' : 'firme'} disponibile
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.colors.primary[500]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {renderMarketStatistics()}
        
        {/* Search Bar - Modern */}
        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Caută firme..."
              placeholderTextColor={theme.colors.text.tertiary}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Text style={styles.clearIcon}>✕</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Category Filters - Modern */}
        <View style={styles.filtersContainer}>
          <Text style={styles.filtersTitle}>Categorii</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filtersScroll}
          >
            {companyTypes.map((type) => (
              <TouchableOpacity
                key={type.id}
                style={[
                  styles.filterChip,
                  selectedType === type.id && styles.filterChipActive,
                ]}
                onPress={() => setSelectedType(type.id)}
                activeOpacity={0.8}
              >
                {selectedType === type.id ? (
                  <LinearGradient
                    colors={[theme.colors.primary[500], theme.colors.primary[600]]}
                    style={styles.filterChipGradient}
                  >
                    <Text style={styles.filterChipIcon}>{type.icon}</Text>
                    <Text style={styles.filterChipTextActive}>{type.name}</Text>
                  </LinearGradient>
                ) : (
                  <>
                    <Text style={styles.filterChipIcon}>{type.icon}</Text>
                    <Text style={styles.filterChipText}>{type.name}</Text>
                  </>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Companies List - Modern Cards */}
        <View style={styles.companiesContainer}>
          {filteredCompanies.length === 0 ? (
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <LinearGradient
                  colors={[theme.colors.gray[100], theme.colors.gray[200]]}
                  style={styles.emptyIconGradient}
                >
                  <Text style={styles.emptyIcon}>🏪</Text>
                </LinearGradient>
              </View>
              <Text style={styles.emptyTitle}>Nicio firmă găsită</Text>
              <Text style={styles.emptyText}>
                Încearcă să modifici filtrele sau căutarea
              </Text>
            </View>
          ) : (
            filteredCompanies.map((company, index) => (
              <TouchableOpacity
                key={company._id}
                style={[
                  styles.companyCard,
                  index === filteredCompanies.length - 1 && styles.companyCardLast,
                ]}
                onPress={() => router.push(`/company/${company._id}`)}
                activeOpacity={0.9}
              >
                {/* Company Header */}
                <View style={styles.companyHeader}>
                  <View style={styles.companyAvatar}>
                    <LinearGradient
                      colors={[theme.colors.primary[400], theme.colors.primary[600]]}
                      style={styles.companyAvatarGradient}
                    >
                      <Text style={styles.companyAvatarText}>
                        {company.name.substring(0, 2).toUpperCase()}
                      </Text>
                    </LinearGradient>
                  </View>
                  <View style={styles.companyInfo}>
                    <View style={styles.companyTitleRow}>
                      <Text style={styles.companyName} numberOfLines={1}>
                        {company.name}
                      </Text>
                      {company.verified && (
                        <View style={styles.verifiedBadge}>
                          <Text style={styles.verifiedIcon}>✓</Text>
                        </View>
                      )}
                    </View>
                    <View style={styles.companyMeta}>
                      <View style={styles.ratingContainer}>
                        <Text style={styles.ratingIcon}>⭐</Text>
                        <Text style={styles.ratingText}>
                          {company.rating?.average.toFixed(1)}
                        </Text>
                        <Text style={styles.ratingCount}>
                          ({company.rating?.count})
                        </Text>
                      </View>
                      <Text style={styles.locationText}>
                        📍 {company.location?.city}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Specialties */}
                <View style={styles.specialtiesContainer}>
                  {company.profile?.specialties?.slice(0, 2).map((specialty: string, idx: number) => (
                    <View key={idx} style={styles.specialtyTag}>
                      <Text style={styles.specialtyText}>{specialty}</Text>
                    </View>
                  ))}
                </View>

                {/* Stats Row */}
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{company.stats?.projectsCompleted || 0}</Text>
                    <Text style={styles.statLabel}>Proiecte</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>{company.profile?.yearsExperience || 0}</Text>
                    <Text style={styles.statLabel}>Ani exp.</Text>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <Text style={styles.statValue}>~{company.stats?.responseTime || 24}h</Text>
                    <Text style={styles.statLabel}>Răspuns</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Contractors List */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contractori Verificați</Text>
          {contractors.map(renderContractor)}
        </View>

        <TouchableOpacity 
          style={styles.button}
          onPress={() => router.push('/marketplace/post-project')}
        >
          <Text style={styles.buttonText}>Postează Proiect</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing['3xl'],
  },
  
  // Header
  header: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing['2xl'],
    backgroundColor: theme.colors.background.primary,
  },
  headerTitle: {
    fontSize: theme.typography.sizes['3xl'],
    fontWeight: '800',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  
  // Search Bar - Modern
  searchContainer: {
    paddingHorizontal: theme.spacing.xl,
    paddingVertical: theme.spacing.lg,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    paddingHorizontal: theme.spacing.lg,
    height: 52,
    ...theme.shadows.sm,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: theme.spacing.md,
  },
  searchInput: {
    flex: 1,
    fontSize: theme.typography.sizes.base,
    color: theme.colors.text.primary,
  },
  clearIcon: {
    fontSize: 18,
    color: theme.colors.text.tertiary,
    padding: theme.spacing.sm,
  },
  
  // Filters - Modern
  filtersContainer: {
    marginBottom: theme.spacing.lg,
  },
  filtersTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  filtersScroll: {
    paddingHorizontal: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.background.primary,
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    marginRight: theme.spacing.sm,
    borderWidth: 1,
    borderColor: theme.colors.border.default,
  },
  filterChipActive: {
    borderWidth: 0,
    padding: 0,
  },
  filterChipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
  },
  filterChipIcon: {
    fontSize: 16,
    marginRight: theme.spacing.xs,
  },
  filterChipText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  filterChipTextActive: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.inverse,
  },
  
  // Companies Container
  companiesContainer: {
    paddingHorizontal: theme.spacing.xl,
  },
  
  // Company Card - Modern
  companyCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.xl,
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  companyCardLast: {
    marginBottom: 0,
  },
  companyHeader: {
    flexDirection: 'row',
    marginBottom: theme.spacing.lg,
  },
  companyAvatar: {
    marginRight: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    ...theme.shadows.sm,
  },
  companyAvatarGradient: {
    width: 56,
    height: 56,
    fontWeight: '500',
  },
  
  // Specialties
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  specialtyTag: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.xs,
    borderRadius: theme.borderRadius.md,
  },
  specialtyText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.primary[700],
    fontWeight: '600',
  },
  
  // Stats Row
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.xs,
  },
  statLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: '100%',
    backgroundColor: theme.colors.border.light,
  },
  
  // Empty State
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing['5xl'],
  },
  emptyIconContainer: {
    marginBottom: theme.spacing.xl,
    borderRadius: theme.borderRadius.full,
  },
  emptyIconGradient: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.full,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyIcon: {
    fontSize: 40,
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
    textAlign: 'center',
  },
});