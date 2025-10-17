import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '@/src/theme';
import { useRouter } from 'expo-router';
import SendMaterialsModal from './SendMaterialsModal';

interface ExtractedData {
  hasEnoughData: boolean;
  confidence: 'high' | 'medium' | 'low';
  project?: {
    title?: string;
    type?: string;
    location?: {
      city?: string;
      county?: string;
    };
    budget?: {
      min?: number;
      max?: number;
      currency?: string;
    };
    technical?: {
      area?: number;
      floors?: number;
      rooms?: number;
    };
  };
  nextQuestions?: string[];
  suggestions?: string[];
}

interface Props {
  extractedData: ExtractedData;
  conversationId: string;
  onCreateProject?: () => void;
  onDismiss?: () => void;
}

export default function ContextCard({ extractedData, conversationId, onCreateProject, onDismiss }: Props) {
  const router = useRouter();
  const [showMaterialsModal, setShowMaterialsModal] = useState(false);

  if (!extractedData.hasEnoughData && extractedData.confidence === 'low') {
    return null;
  }

  const { project, confidence, hasEnoughData, nextQuestions, suggestions } = extractedData;

  const getConfidenceColor = () => {
    switch (confidence) {
      case 'high': return theme.colors.success[500];
      case 'medium': return theme.colors.warning[500];
      case 'low': return theme.colors.gray[400];
      default: return theme.colors.gray[400];
    }
  };

  const getConfidenceText = () => {
    switch (confidence) {
      case 'high': return '✅ Date complete';
      case 'medium': return '⚠️ Mai sunt detalii de completat';
      case 'low': return '📝 Mai multe informații necesare';
      default: return '';
    }
  };

  const formatBudget = () => {
    if (!project?.budget) return null;
    const { min, max, currency } = project.budget;
    if (min && max) {
      return `${min.toLocaleString()} - ${max.toLocaleString()} ${currency}`;
    }
    return null;
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.headerIcon}>🏗️</Text>
            <View>
              <Text style={styles.headerTitle}>Proiect detectat</Text>
              <View style={styles.confidenceBadge}>
                <View 
                  style={[
                    styles.confidenceDot, 
                    { backgroundColor: getConfidenceColor() }
                  ]} 
                />
                <Text style={styles.confidenceText}>{getConfidenceText()}</Text>
              </View>
            </View>
          </View>
          {onDismiss && (
            <TouchableOpacity
              style={styles.dismissButton}
              onPress={onDismiss}
              activeOpacity={0.7}
            >
              <Text style={styles.dismissIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Project Details */}
        {project && (
          <View style={styles.details}>
            {project.type && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tip:</Text>
                <Text style={styles.detailValue}>
                  {project.type.charAt(0).toUpperCase() + project.type.slice(1)}
                </Text>
              </View>
            )}

            {project.location?.city && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Locație:</Text>
                <Text style={styles.detailValue}>
                  {project.location.city}
                  {project.location.county && `, ${project.location.county}`}
                </Text>
              </View>
            )}

            {formatBudget() && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Buget:</Text>
                <Text style={styles.detailValue}>{formatBudget()}</Text>
              </View>
            )}

            {project.technical?.area && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Suprafață:</Text>
                <Text style={styles.detailValue}>{project.technical.area} m²</Text>
              </View>
            )}

            {project.technical?.rooms && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Camere:</Text>
                <Text style={styles.detailValue}>{project.technical.rooms}</Text>
              </View>
            )}
          </View>
        )}

        {/* Next Questions */}
        {nextQuestions && nextQuestions.length > 0 && (
          <View style={styles.questionsSection}>
            <Text style={styles.sectionTitle}>💡 Întrebări recomandate:</Text>
            {nextQuestions.slice(0, 2).map((question, index) => (
              <View key={index} style={styles.questionItem}>
                <Text style={styles.questionBullet}>•</Text>
                <Text style={styles.questionText}>{question}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Suggestions */}
        {suggestions && suggestions.length > 0 && (
          <View style={styles.suggestionsSection}>
            <Text style={styles.sectionTitle}>✨ Sugestii:</Text>
            {suggestions.slice(0, 2).map((suggestion, index) => (
              <View key={index} style={styles.suggestionItem}>
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Action Buttons */}
        {hasEnoughData && confidence !== 'low' && (
          <View style={styles.actionsContainer}>
            <TouchableOpacity
              style={styles.createButton}
              onPress={onCreateProject}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={[theme.colors.primary[500], theme.colors.primary[600]]}
                style={styles.createGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.createIcon}>✨</Text>
                <Text style={styles.createText}>Creează Proiect</Text>
                <Text style={styles.createArrow}>→</Text>
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.materialsButton}
              onPress={() => setShowMaterialsModal(true)}
              activeOpacity={0.9}
            >
              <LinearGradient
                colors={['#10B981', '#059669']}
                style={styles.materialsGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
              >
                <Text style={styles.materialsIcon}>📦</Text>
                <Text style={styles.materialsText}>Vindem-Ieftin</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        )}

        {/* Send Materials Modal */}
        <SendMaterialsModal
          visible={showMaterialsModal}
          onClose={() => setShowMaterialsModal(false)}
          conversationId={conversationId}
          projectId={undefined}
          onSuccess={() => {
            console.log('✅ Materials sent successfully');
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
  },
  card: {
    backgroundColor: theme.colors.background.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.lg,
    borderWidth: 2,
    borderColor: theme.colors.primary[200],
    ...theme.shadows.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    flex: 1,
  },
  headerIcon: {
    fontSize: 32,
  },
  headerTitle: {
    fontSize: theme.typography.sizes.lg,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: 4,
  },
  confidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  confidenceDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  confidenceText: {
    fontSize: theme.typography.sizes.xs,
    color: theme.colors.text.secondary,
    fontWeight: '600',
  },
  details: {
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  detailLabel: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    fontWeight: '600',
    width: 80,
  },
  detailValue: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.primary,
    fontWeight: '500',
    flex: 1,
  },
  questionsSection: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  sectionTitle: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '700',
    color: theme.colors.text.primary,
    marginBottom: theme.spacing.sm,
  },
  questionItem: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  questionBullet: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary[500],
    fontWeight: 'bold',
  },
  questionText: {
    flex: 1,
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.text.secondary,
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.sm,
  },
  suggestionsSection: {
    marginTop: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  suggestionItem: {
    backgroundColor: theme.colors.primary[50],
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.primary[400],
  },
  suggestionText: {
    fontSize: theme.typography.sizes.sm,
    color: theme.colors.primary[700],
    lineHeight: theme.typography.lineHeights.normal * theme.typography.sizes.sm,
  },
  createButton: {
    marginTop: theme.spacing.md,
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.lg,
  },
  createGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  createIcon: {
    fontSize: 20,
  },
  createText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '700',
    color: theme.colors.text.inverse,
  },
  createArrow: {
    fontSize: 20,
    color: theme.colors.text.inverse,
    fontWeight: 'bold',
  },
  actionsContainer: {
    marginTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  materialsButton: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    ...theme.shadows.md,
  },
  materialsGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    gap: theme.spacing.sm,
  },
  materialsIcon: {
    fontSize: 18,
  },
  materialsText: {
    fontSize: theme.typography.sizes.base,
    fontWeight: '600',
    color: theme.colors.text.inverse,
  },
  dismissButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.gray[100],
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: theme.spacing.sm,
  },
  dismissIcon: {
    fontSize: 18,
    color: theme.colors.gray[600],
    fontWeight: '600',
  },
});
