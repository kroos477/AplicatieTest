import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  RefreshControl,
  ActivityIndicator,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';

import { theme } from '@/src/theme';
import GradientButton from '@/src/components/common/GradientButton';
import { contractorService } from '@/src/services/contractorService';
import { websocketService } from '@/src/services/websocketService';
import { haptics } from '@/src/utils/haptics';

import {
  ContractorProfile,
  ProjectPosting,
  ContractorSearchFilters,
  ProjectBid,
  BidComparison,
} from '@/src/types/contractor';

interface ContractorMarketplaceProps {
  userType: 'client' | 'contractor';
  userId: string;
  onContractorSelect?: (contractor: ContractorProfile) => void;
  onProjectPostingSelect?: (posting: ProjectPosting) => void;
}

export default function ContractorMarketplace({
  userType,
  userId,
  onContractorSelect,
  onProjectPostingSelect,
}: ContractorMarketplaceProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'contractors' | 'projects' | 'bids'>('contractors');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // Contractors state
  const [contractors, setContractors] = useState<ContractorProfile[]>([]);
  const [contractorFilters, setContractorFilters] = useState<ContractorSearchFilters>({
    sortBy: 'rating',
    sortOrder: 'desc',
  });

  // Projects state
  const [projects, setProjects] = useState<ProjectPosting[]>([]);
  const [myProjects, setMyProjects] = useState<ProjectPosting[]>([]);

  // Bids state
  const [myBids, setMyBids] = useState<ProjectBid[]>([]);
  const [bidComparison, setBidComparison] = useState<BidComparison | null>(null);

  // Search and filters
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [locationPermission, setLocationPermission] = useState(false);

  // WebSocket for real-time updates
  useEffect(() => {
    const handleNewBid = (bid: ProjectBid) => {
      if (bid.contractorId === userId) {
        setMyBids(prev => [bid, ...prev]);
      }
      // Update project bids if it's one of our projects
      setProjects(prev => prev.map(project =>
        project.id === bid.id
          ? { ...project, bids: [...project.bids, bid] }
          : project
      ));
    };

    const handleBidUpdate = (updatedBid: ProjectBid) => {
      setMyBids(prev => prev.map(bid =>
        bid.id === updatedBid.id ? updatedBid : bid
      ));
    };

    websocketService.on('contractor_bid', handleNewBid);
    websocketService.on('bid_update', handleBidUpdate);

    return () => {
      websocketService.off('contractor_bid');
      websocketService.off('bid_update');
    };
  }, [userId]);

  // Request location permission for nearby contractors
  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setLocationPermission(status === 'granted');
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const loadContractors = async (filters?: ContractorSearchFilters) => {
    setLoading(true);
    try {
      let result;

      if (filters?.location && locationPermission) {
        // Get user location for nearby search
        const location = await Location.getCurrentPositionAsync({});
        result = await contractorService.getNearbyContractors(
          location.coords.latitude,
          location.coords.longitude,
          50
        );
      } else if (searchQuery) {
        // Search by specialization or location
        const searchResult = await contractorService.searchContractors({
          ...contractorFilters,
          specializations: searchQuery.split(' '),
          ...filters,
        });
        result = searchResult.contractors;
      } else {
        // Get top rated contractors
        result = await contractorService.getTopRatedContractors(20);
      }

      setContractors(result);
    } catch (error) {
      console.error('Error loading contractors:', error);
      Alert.alert('Eroare', 'Nu am putut încărca lista de constructori');
    } finally {
      setLoading(false);
    }
  };

  const loadProjects = async () => {
    setLoading(true);
    try {
      const [allProjects, userProjects] = await Promise.all([
        contractorService.getProjectPostings({
          status: 'active',
          limit: 50,
        }),
        // Load user's projects if client
        userType === 'client'
          ? contractorService.getProjectPostings({ status: 'active' })
          : Promise.resolve([]),
      ]);

      setProjects(allProjects);
      if (userType === 'client') {
        setMyProjects(userProjects);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
      Alert.alert('Eroare', 'Nu am putut încărca proiectele');
    } finally {
      setLoading(false);
    }
  };

  const loadMyBids = async () => {
    setLoading(true);
    try {
      // This would need to be implemented in the service
      // For now, we'll use mock data
      setMyBids([]);
    } catch (error) {
      console.error('Error loading bids:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([
      loadContractors(),
      loadProjects(),
      userType === 'contractor' ? loadMyBids() : Promise.resolve(),
    ]);
    setRefreshing(false);
  };

  useEffect(() => {
    handleRefresh();
  }, [activeTab, contractorFilters]);

  const renderContractorCard = ({ item }: { item: ContractorProfile }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onContractorSelect?.(item)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.companyInfo}>
          <Text style={styles.companyName}>{item.companyName}</Text>
          <Text style={styles.licenseInfo}>
            Licență {item.licenseType} • {item.location.city}
          </Text>
        </View>
        <View style={[
          styles.verificationBadge,
          item.verification.isVerified ? styles.verifiedBadge : styles.unverifiedBadge
        ]}>
          <Text style={styles.verificationText}>
            {item.verification.isVerified ? '✓ Verificat' : 'În verificare'}
          </Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.ratingContainer}>
          <Text style={styles.ratingScore}>⭐ {item.ratings.overall.toFixed(1)}</Text>
          <Text style={styles.reviewCount}>({item.ratings.totalReviews} recenzii)</Text>
        </View>

        <View style={styles.experienceContainer}>
          <Text style={styles.experienceText}>
            {item.experience.years} ani experiență
          </Text>
          <Text style={styles.projectsText}>
            {item.experience.completedProjects} proiecte finalizate
          </Text>
        </View>

        <View style={styles.specializationsContainer}>
          {item.specializations.slice(0, 3).map((spec, index) => (
            <View key={index} style={styles.specializationTag}>
              <Text style={styles.specializationText}>{spec.name}</Text>
            </View>
          ))}
          {item.specializations.length > 3 && (
            <Text style={styles.moreSpecializations}>
              +{item.specializations.length - 3} mai multe
            </Text>
          )}
        </View>

        <View style={styles.pricingContainer}>
          <Text style={styles.priceRange}>
            {item.pricing.baseRate.toLocaleString()} - {item.pricing.maxProjectValue.toLocaleString()} EUR
          </Text>
          <Text style={styles.availabilityStatus}>
            {item.availability.status === 'available' ? '✅ Disponibil' : '⏳ Ocupat'}
          </Text>
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.contactButton}
          onPress={() => {
            // Navigate to contractor profile
            router.push(`/contractor/${item.id}` as any);
          }}
        >
          <Text style={styles.contactButtonText}>Vezi profil</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.messageButton}
          onPress={() => {
            // Open chat with contractor
            router.push(`/chat?contractorId=${item.id}` as any);
          }}
        >
          <Text style={styles.messageButtonText}>💬 Mesaj</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderProjectCard = ({ item }: { item: ProjectPosting }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onProjectPostingSelect?.(item)}
    >
      <View style={styles.cardHeader}>
        <View style={styles.projectInfo}>
          <Text style={styles.projectTitle}>{item.title}</Text>
          <Text style={styles.projectLocation}>
            📍 {item.location.city}, {item.location.county}
          </Text>
        </View>
        <View style={styles.bidCount}>
          <Text style={styles.bidCountText}>{item.bids.length} oferte</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <Text style={styles.projectDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.projectDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Suprafață</Text>
            <Text style={styles.detailValue}>{item.surface} m²</Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Buget</Text>
            <Text style={styles.detailValue}>
              {item.budget.min.toLocaleString()} - {item.budget.max.toLocaleString()} EUR
            </Text>
          </View>

          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Tip</Text>
            <Text style={styles.detailValue}>{item.type}</Text>
          </View>
        </View>

        <View style={styles.projectTags}>
          {item.requirements.specializations.slice(0, 2).map((spec, index) => (
            <View key={index} style={styles.tag}>
              <Text style={styles.tagText}>{spec}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.viewButton}
          onPress={() => router.push(`/project-posting/${item.id}` as any)}
        >
          <Text style={styles.viewButtonText}>Vezi detalii</Text>
        </TouchableOpacity>

        {userType === 'contractor' && (
          <TouchableOpacity
            style={styles.bidButton}
            onPress={() => handlePlaceBid(item.id)}
          >
            <Text style={styles.bidButtonText}>Plasează ofertă</Text>
          </TouchableOpacity>
        )}
      </View>
    </TouchableOpacity>
  );

  const handlePlaceBid = (postingId: string) => {
    // Navigate to bid placement screen
            router.push(`/place-bid/${postingId}` as any);
  };

  const renderFilters = () => (
    <View style={styles.filtersContainer}>
      <TextInput
        style={styles.searchInput}
        placeholder="Caută după specializare, locație..."
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={styles.filterButtons}>
        <TouchableOpacity
          style={[styles.filterButton, contractorFilters.sortBy === 'rating' && styles.activeFilter]}
          onPress={() => setContractorFilters(prev => ({ ...prev, sortBy: 'rating' }))}
        >
          <Text style={styles.filterButtonText}>⭐ Rating</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, contractorFilters.sortBy === 'experience' && styles.activeFilter]}
          onPress={() => setContractorFilters(prev => ({ ...prev, sortBy: 'experience' }))}
        >
          <Text style={styles.filterButtonText}>🏗️ Experiență</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, contractorFilters.sortBy === 'distance' && styles.activeFilter]}
          onPress={() => setContractorFilters(prev => ({ ...prev, sortBy: 'distance' }))}
        >
          <Text style={styles.filterButtonText}>📍 Distanță</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case 'contractors':
        return (
          <FlatList
            data={contractors}
            renderItem={renderContractorCard}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nu am găsit constructori</Text>
                <Text style={styles.emptySubtext}>Încearcă să ajustezi filtrele de căutare</Text>
              </View>
            }
          />
        );

      case 'projects':
        return (
          <FlatList
            data={projects}
            renderItem={renderProjectCard}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nu sunt proiecte disponibile</Text>
                <TouchableOpacity
                  style={styles.postProjectButton}
                  onPress={() => router.push('/post-project' as any)}
                >
                  <Text style={styles.postProjectButtonText}>Postează primul tău proiect</Text>
                </TouchableOpacity>
              </View>
            }
          />
        );

      case 'bids':
        return (
          <FlatList
            data={myBids}
            renderItem={renderBidCard}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
            }
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>Nu ai nicio ofertă încă</Text>
                <Text style={styles.emptySubtext}>Caută proiecte și plasează prima ofertă</Text>
              </View>
            }
          />
        );

      default:
        return null;
    }
  };

  const renderBidCard = ({ item }: { item: ProjectBid }) => (
    <View style={styles.bidCard}>
      <View style={styles.bidHeader}>
        <Text style={styles.bidProjectTitle}>{item.contractorName}</Text>
        <View style={[
          styles.bidStatus,
          item.status === 'pending' ? styles.bidStatusPending :
          item.status === 'accepted' ? styles.bidStatusAccepted :
          styles.bidStatusRejected
        ]}>
          <Text style={styles.bidStatusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.bidContent}>
        <Text style={styles.bidAmount}>
          {item.proposedPrice.toLocaleString()} EUR
        </Text>
        <Text style={styles.bidDuration}>
          {item.proposedDuration} săptămâni
        </Text>
        <Text style={styles.bidMessage} numberOfLines={2}>
          {item.message}
        </Text>
      </View>

      <View style={styles.bidActions}>
        <TouchableOpacity style={styles.viewBidButton}>
          <Text style={styles.viewBidButtonText}>Vezi detalii</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#2ECC71', '#27AE60']} style={styles.header}>
        <Text style={styles.headerTitle}>
          {userType === 'client' ? 'Găsește Constructor' : 'Marketplace Proiecte'}
        </Text>
        <Text style={styles.headerSubtitle}>
          {userType === 'client'
            ? 'Constructor verificat pentru proiectul tău'
            : 'Găsește proiecte potrivite pentru afacerea ta'
          }
        </Text>
      </LinearGradient>

      {/* Tabs */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'contractors' && styles.activeTab]}
          onPress={() => setActiveTab('contractors')}
        >
          <Text style={[styles.tabText, activeTab === 'contractors' && styles.activeTabText]}>
            🏗️ Constructori
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'projects' && styles.activeTab]}
          onPress={() => setActiveTab('projects')}
        >
          <Text style={[styles.tabText, activeTab === 'projects' && styles.activeTabText]}>
            📋 Proiecte
          </Text>
        </TouchableOpacity>

        {userType === 'contractor' && (
          <TouchableOpacity
            style={[styles.tab, activeTab === 'bids' && styles.activeTab]}
            onPress={() => setActiveTab('bids')}
          >
            <Text style={[styles.tabText, activeTab === 'bids' && styles.activeTabText]}>
              💼 Ofertele mele
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Filters */}
      {activeTab === 'contractors' && renderFilters()}

      {/* Content */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary[500]} />
          <Text style={styles.loadingText}>Se încarcă...</Text>
        </View>
      ) : (
        renderTabContent()
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => {
          if (userType === 'client') {
            router.push('/post-project' as any);
          } else {
            router.push('/contractor-profile' as any);
          }
        }}
      >
        <Text style={styles.fabIcon}>
          {userType === 'client' ? '➕' : '👷'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    padding: 24,
    paddingTop: 60,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -20,
    borderRadius: 12,
    padding: 4,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#2ECC71',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  filtersContainer: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#F9FAFB',
    marginBottom: 12,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  filterButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  activeFilter: {
    backgroundColor: '#2ECC71',
    borderColor: '#2ECC71',
  },
  filterButtonText: {
    fontSize: 12,
    color: '#6B7280',
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  licenseInfo: {
    fontSize: 12,
    color: '#6B7280',
  },
  verificationBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  verifiedBadge: {
    backgroundColor: '#ECFDF5',
  },
  unverifiedBadge: {
    backgroundColor: '#FEF3C7',
  },
  verificationText: {
    fontSize: 10,
    fontWeight: '600',
  },
  cardContent: {
    padding: 16,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingScore: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F59E0B',
    marginRight: 8,
  },
  reviewCount: {
    fontSize: 12,
    color: '#6B7280',
  },
  experienceContainer: {
    marginBottom: 12,
  },
  experienceText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 2,
  },
  projectsText: {
    fontSize: 12,
    color: '#6B7280',
  },
  specializationsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
  specializationTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  specializationText: {
    fontSize: 10,
    color: '#1D4ED8',
    fontWeight: '500',
  },
  moreSpecializations: {
    fontSize: 10,
    color: '#6B7280',
    marginTop: 6,
  },
  pricingContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceRange: {
    fontSize: 16,
    fontWeight: '700',
    color: '#059669',
  },
  availabilityStatus: {
    fontSize: 12,
    fontWeight: '500',
  },
  cardActions: {
    flexDirection: 'row',
    padding: 16,
    paddingTop: 0,
    gap: 12,
  },
  contactButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  messageButton: {
    flex: 1,
    backgroundColor: '#2ECC71',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  messageButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  projectInfo: {
    flex: 1,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  projectLocation: {
    fontSize: 12,
    color: '#6B7280',
  },
  bidCount: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bidCountText: {
    fontSize: 10,
    color: '#1D4ED8',
    fontWeight: '600',
  },
  projectDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  projectDetails: {
    flexDirection: 'row',
    marginBottom: 12,
    gap: 16,
  },
  detailItem: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 10,
    color: '#6B7280',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  projectTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 6,
    marginBottom: 4,
  },
  tagText: {
    fontSize: 10,
    color: '#6B7280',
  },
  viewButton: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  bidButton: {
    flex: 1,
    backgroundColor: '#2ECC71',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  bidButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  bidCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  bidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bidProjectTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  bidStatus: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  bidStatusPending: {
    backgroundColor: '#FEF3C7',
  },
  bidStatusAccepted: {
    backgroundColor: '#ECFDF5',
  },
  bidStatusRejected: {
    backgroundColor: '#FEF2F2',
  },
  bidStatusText: {
    fontSize: 10,
    fontWeight: '600',
  },
  bidContent: {
    marginBottom: 12,
  },
  bidAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#059669',
    marginBottom: 4,
  },
  bidDuration: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
  },
  bidMessage: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  bidActions: {
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 12,
  },
  viewBidButton: {
    backgroundColor: '#F3F4F6',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewBidButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 24,
  },
  postProjectButton: {
    backgroundColor: '#2ECC71',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  postProjectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2ECC71',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  fabIcon: {
    fontSize: 24,
    color: '#FFFFFF',
  },
});
