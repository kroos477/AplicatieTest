import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, ActivityIndicator, Linking } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';
import { projectService } from '@/src/services/projectService';
import GradientButton from '@/src/components/common/GradientButton';
import { haptics } from '@/src/utils/haptics';

interface Props {
  project: any;
}

export default function ProjectMarketplace({ project }: Props) {
  const [bids, setBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    loadBids();
  }, [project._id]);

  const loadBids = async () => {
    try {
      setLoading(true);
      const response = await projectService.getProjectBids(project._id);
      setBids(response.data || []);
    } catch (error) {
      console.error('Error loading bids:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostToMarketplace = async () => {
    try {
      await haptics.medium();

      setPosting(true);
      await projectService.postToMarketplace(project._id);
      Alert.alert('✅ Succes', 'Proiect postat pe marketplace! Firmele vor putea face oferte.');
      loadBids();
    } catch (error: any) {
      Alert.alert('❌ Eroare', error.message || 'Nu s-a putut posta pe marketplace');
    } finally {
      setPosting(false);
    }
  };

  const handleContactCompany = (bid: any) => {
    const phone = bid.company?.contact?.phone;
    const email = bid.company?.contact?.email;
    
    if (phone) {
      Linking.openURL(`tel:${phone}`);
    } else if (email) {
      Linking.openURL(`mailto:${email}`);
    } else {
      Alert.alert('Info', 'Contact info not available');
    }
  };

  const renderBid = ({ item, index }: { item: any; index: number }) => {
    const getRankColor = (): [string, string] => {
      switch (index) {
        case 0: return ['#FFD700', '#FFA500'];
        case 1: return ['#C0C0C0', '#A0A0A0'];
        case 2: return ['#CD7F32', '#B8860B'];
        default: return [theme.colors.gray[300], theme.colors.gray[400]];
      }
    };

    const rankEmoji = index === 0 ? '🥇' : index === 1 ? '🥈' : '🥉';

    return (
      <TouchableOpacity style={styles.bidCard} activeOpacity={0.8}>
        <View style={styles.bidHeader}>
          <View style={styles.rankContainer}>
            <LinearGradient colors={getRankColor()} style={styles.rankBadge}>
              <Text style={styles.rankEmoji}>{rankEmoji}</Text>
            </LinearGradient>
          </View>
          
          <View style={styles.companyInfo}>
            <Text style={styles.companyName}>{item.company}</Text>
            <View style={styles.ratingRow}>
              <Text style={styles.ratingStar}>⭐</Text>
              <Text style={styles.ratingText}>{item.rating}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bidDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>💰 Preț</Text>
            <Text style={styles.detailValue}>€{item.price.toLocaleString()}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>⏱️ Timeline</Text>
            <Text style={styles.detailValue}>{item.timeline} săpt</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>🌱 Eco</Text>
            <Text style={styles.detailValue}>{item.ecoScore}%</Text>
          </View>
        </View>

        <TouchableOpacity 
          style={styles.contactButton}
          onPress={() => handleContactCompany(item)}
        >
          <LinearGradient
            colors={[theme.colors.primary[500], theme.colors.primary[600]]}
            style={styles.buttonGradient}
          >
            <Text style={styles.buttonText}>Contactează</Text>
          </LinearGradient>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={theme.colors.primary[500]} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Oferte Firme</Text>
          <Text style={styles.subtitle}>{bids.length} oferte primite</Text>
        </View>
        <GradientButton
          title={posting ? "Se postează..." : "+ Postează"}
          onPress={handlePostToMarketplace}
          disabled={posting}
          variant="secondary"
          leftIcon={posting ? "⏳" : "📢"}
          size="medium"
        />
      </View>

      {bids.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyIcon}>🏪</Text>
          <Text style={styles.emptyTitle}>Nicio ofertă încă</Text>
          <Text style={styles.emptyText}>Postează proiectul pe marketplace pentru a primi oferte de la firme</Text>
        </View>
      ) : (
        <FlatList
          data={bids}
          renderItem={renderBid}
          keyExtractor={item => item._id || item.id}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.xl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    fontSize: theme.typography.sizes['2xl'],
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  subtitle: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    marginTop: 4,
  },
  postButton: {
    backgroundColor: theme.colors.secondary[500],
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
  },
  postButtonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
  },
  list: {
    gap: theme.spacing.md,
  },
  bidCard: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  bidHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  rankContainer: {
    marginRight: theme.spacing.md,
  },
  rankBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rankEmoji: {
    fontSize: 24,
  },
  companyInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingStar: {
    fontSize: 14,
    marginRight: 4,
  },
  ratingText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.primary,
  },
  bidDetails: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.background.secondary,
    borderRadius: theme.borderRadius.lg,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  contactButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
  },
  buttonGradient: {
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  buttonText: {
    color: theme.colors.text.inverse,
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
  },
  postButtonDisabled: {
    opacity: 0.6,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing['5xl'],
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: theme.spacing.xl,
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
    paddingHorizontal: theme.spacing['2xl'],
  },
});
