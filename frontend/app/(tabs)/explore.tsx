import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';

export default function ResourcesScreen() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = [
    { id: 'all', name: 'Toate', icon: '📚' },
    { id: 'legal', name: 'Legislație', icon: '⚖️' },
    { id: 'guides', name: 'Ghiduri', icon: '📖' },
    { id: 'tips', name: 'Sfaturi', icon: '💡' },
    { id: 'tools', name: 'Instrumente', icon: '🛠️' },
  ];

  const resources = [
    {
      id: '1',
      category: 'legal',
      icon: '📄',
      title: 'OUG 31/2025 - Auto-aprobare 30 zile',
      description: 'Legislație nouă: construcțiile sub 100m² pot începe automat după 30 zile de la depunere.',
      gradient: [theme.colors.primary[500], theme.colors.primary[600]],
      action: 'Vezi detalii',
      onPress: () => {},
    },
    {
      id: '2',
      category: 'legal',
      icon: '💰',
      title: 'Fonduri PNRR 2025',
      description: 'Până la 50.000€ nerambursabil pentru renovări energetice. Verifică eligibilitatea!',
      gradient: ['#10B981', '#059669'],
      action: 'Check eligibilitate',
      onPress: () => {},
    },
    {
      id: '3',
      category: 'guides',
      icon: '🏗️',
      title: 'Ghid Complet: Autorizație Construire',
      description: 'Pași detalițați pentru obținerea autorizației: documente necesare, termene, costuri.',
      gradient: [theme.colors.secondary[500], theme.colors.secondary[600]],
      action: 'Citește ghidul',
      onPress: () => {},
    },
    {
      id: '4',
      category: 'tips',
      icon: '💡',
      title: 'Cum să economisești la materiale',
      description: 'Cele mai bune momente să cumperi materiale + strategii de negociere cu furnizorii.',
      gradient: ['#F59E0B', '#D97706'],
      action: 'Vezi sfaturi',
      onPress: () => {},
    },
    {
      id: '5',
      category: 'guides',
      icon: '📐',
      title: 'Calculare Corectă a Cantităților',
      description: 'Formule și tips pentru a calcula exact materialele necesare fără risipă.',
      gradient: ['#8B5CF6', '#7C3AED'],
      action: 'Calculator',
      onPress: () => {},
    },
    {
      id: '6',
      category: 'tips',
      icon: '⚠️',
      title: 'Red Flags: Semne de alarmă la firme',
      description: '10 semne că o firmă de construcții nu e de încredere. Învață să le recunoști!',
      gradient: ['#EF4444', '#DC2626'],
      action: 'Află mai multe',
      onPress: () => {},
    },
    {
      id: '7',
      category: 'tools',
      icon: '🧮',
      title: 'Calculator Buget Construcție',
      description: 'Estimează bugetul real al proiectului bazat pe prețuri actuale 2025.',
      gradient: [theme.colors.accent[500], theme.colors.accent[600]],
      action: 'Deschide calculator',
      onPress: () => {},
    },
    {
      id: '8',
      category: 'legal',
      icon: '📋',
      title: 'Legea 50/1991 - Excepții',
      description: 'Situații în care NU ai nevoie de autorizație de construire. Economisești timp și bani!',
      gradient: [theme.colors.primary[500], theme.colors.primary[600]],
      action: 'Vezi excepții',
      onPress: () => {},
    },
    {
      id: '9',
      category: 'tips',
      icon: '📅',
      title: 'Sezonalitate în Construcții',
      description: 'Când e cel mai bun moment să începi? Avantaje/dezavantaje fiecare sezon.',
      gradient: ['#10B981', '#059669'],
      action: 'Planifică smart',
      onPress: () => {},
    },
    {
      id: '10',
      category: 'guides',
      icon: '🔍',
      title: 'Verificare Firmă Construcții',
      description: 'Checklist complet: licențe, asigurări, istoric, recenzii. Nu te lăsa păcălit!',
      gradient: [theme.colors.secondary[500], theme.colors.secondary[600]],
      action: 'Vezi checklist',
      onPress: () => {},
    },
  ];

  const filteredResources = selectedCategory === 'all'
    ? resources
    : resources.filter(r => r.category === selectedCategory);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Resurse & Ghiduri</Text>
        <Text style={styles.headerSubtitle}>
          Tot ce trebuie să știi despre construcții în România
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Categories Filter */}
        <View style={styles.categoriesSection}>
          <Text style={styles.categoriesTitle}>Categorii</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoriesScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.categoryChip,
                  selectedCategory === category.id && styles.categoryChipActive,
                ]}
                onPress={() => setSelectedCategory(category.id)}
                activeOpacity={0.8}
              >
                {selectedCategory === category.id ? (
                  <LinearGradient
                    colors={[theme.colors.primary[500], theme.colors.primary[600]]}
                    style={styles.categoryChipGradient}
                  >
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <Text style={styles.categoryNameActive}>{category.name}</Text>
                  </LinearGradient>
                ) : (
                  <>
                    <Text style={styles.categoryIcon}>{category.icon}</Text>
                    <Text style={styles.categoryName}>{category.name}</Text>
                  </>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Resources Grid */}
        <View style={styles.resourcesContainer}>
          {filteredResources.map((resource) => (
            <TouchableOpacity
              key={resource.id}
              style={styles.resourceCard}
              onPress={resource.onPress}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={resource.gradient}
                style={styles.resourceGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <View style={styles.resourceIconContainer}>
                  <Text style={styles.resourceIcon}>{resource.icon}</Text>
                </View>
                <Text style={styles.resourceTitle} numberOfLines={2}>
                  {resource.title}
                </Text>
                <Text style={styles.resourceDescription} numberOfLines={3}>
                  {resource.description}
                </Text>
                <View style={styles.resourceAction}>
                  <Text style={styles.resourceActionText}>{resource.action}</Text>
                  <Text style={styles.resourceActionArrow}>→</Text>
                </View>
              </LinearGradient>
            </TouchableOpacity>
          ))}
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoIconContainer}>
            <Text style={styles.infoIcon}>💬</Text>
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Ai nevoie de ajutor?</Text>
            <Text style={styles.infoText}>
              Asistentul nostru AI te poate ajuta cu orice întrebare despre construcții!
            </Text>
            <TouchableOpacity
              style={styles.infoButton}
              onPress={() => {}}
              activeOpacity={0.8}
            >
              <Text style={styles.infoButtonText}>Vorbește cu AI →</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: theme.spacing['3xl'],
  },
  categoriesSection: {
    marginBottom: theme.spacing.xl,
  },
  categoriesTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.secondary,
    paddingHorizontal: theme.spacing.xl,
    marginBottom: theme.spacing.md,
  },
  categoriesScroll: {
    paddingHorizontal: theme.spacing.xl,
    gap: theme.spacing.sm,
  },
  categoryChip: {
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
  categoryChipActive: {
    borderWidth: 0,
    padding: 0,
  },
  categoryChipGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
  },
  categoryIcon: {
    fontSize: 16,
    marginRight: theme.spacing.xs,
  },
  categoryName: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  categoryNameActive: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.inverse,
  },
  resourcesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: theme.spacing.xl,
    gap: theme.spacing.md,
  },
  resourceCard: {
    width: '48%',
    borderRadius: theme.borderRadius.xl,
    overflow: 'hidden',
    marginBottom: theme.spacing.md,
    ...theme.shadows.md,
  },
  resourceGradient: {
    padding: theme.spacing.lg,
    minHeight: 200,
    justifyContent: 'space-between',
  },
  resourceIconContainer: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  resourceIcon: {
    fontSize: 24,
  },
  resourceTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
    marginBottom: theme.spacing.sm,
  },
  resourceDescription: {
    fontSize: theme.typography.sizes.xs,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.xs,
    marginBottom: theme.spacing.md,
  },
  resourceAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resourceActionText: {
    fontSize: theme.typography.sizes.xs,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.95)',
  },
  resourceActionArrow: {
    fontSize: 18,
    color: theme.colors.text.inverse,
    fontWeight: 'bold',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: theme.colors.secondary[50],
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    marginHorizontal: theme.spacing.xl,
    marginTop: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.secondary[200],
  },
  infoIconContainer: {
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.secondary[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  infoIcon: {
    fontSize: 20,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.secondary[900],
    marginBottom: theme.spacing.xs,
  },
  infoText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.secondary[800],
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.sm,
    marginBottom: theme.spacing.md,
  },
  infoButton: {
    alignSelf: 'flex-start',
    backgroundColor: theme.colors.secondary[500],
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.full,
  },
  infoButtonText: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
});
