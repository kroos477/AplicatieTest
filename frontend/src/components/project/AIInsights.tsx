import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import { theme } from '@/src/theme';
import { Ionicons } from '@expo/vector-icons';

interface AIAnalysis {
  defects?: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high';
    location: string;
    recommendations: string[];
  }>;
  qualityScore?: number;
  safetyIssues?: Array<{
    issue: string;
    risk: 'low' | 'medium' | 'high';
    action: string;
  }>;
  progressPrediction?: {
    onTrack: boolean;
    completionDate: string;
    confidence: number;
    potentialDelays: string[];
  };
  recommendations: string[];
}

interface AIInsightsProps {
  analysis: AIAnalysis;
  onRefreshAnalysis: () => void;
  onViewDetails?: (section: string) => void;
}

export default function AIInsights({
  analysis,
  onRefreshAnalysis,
  onViewDetails
}: AIInsightsProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  const getSeverityColor = (severity: 'low' | 'medium' | 'high') => {
    switch (severity) {
      case 'low':
        return theme.colors.success;
      case 'medium':
        return theme.colors.warning;
      case 'high':
        return theme.colors.error;
      default:
        return theme.colors.gray[500];
    }
  };

  const renderDefectsSection = () => {
    if (!analysis?.defects?.length) return null;

    return (
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => setExpandedSection(
            expandedSection === 'defects' ? null : 'defects'
          )}
        >
          <View style={styles.sectionTitle}>
            <Ionicons name="warning" size={20} color={theme.colors.warning} />
            <ThemedText style={styles.sectionTitleText}>
              Defecte Detectate ({analysis.defects.length})
            </ThemedText>
          </View>
          <Ionicons
            name={expandedSection === 'defects' ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={theme.colors.gray[600]}
          />
        </TouchableOpacity>

        {expandedSection === 'defects' && (
          <View style={styles.sectionContent}>
            {analysis.defects.map((defect, index) => (
              <View key={index} style={styles.defectItem}>
                <View style={styles.defectHeader}>
                  <ThemedText style={styles.defectType}>{defect?.type || 'Necunoscut'}</ThemedText>
                  <View style={[
                    styles.severityBadge,
                    { backgroundColor: getSeverityColor(defect?.severity || 'low') + '20' }
                  ]}>
                    <ThemedText style={[
                      styles.severityText,
                      { color: getSeverityColor(defect?.severity || 'low') }
                    ]}>
                      {(defect?.severity || 'low').toUpperCase()}
                    </ThemedText>
                  </View>
                </View>
                <ThemedText style={styles.defectLocation}>
                  Locație: {defect?.location || 'Nespecificată'}
                </ThemedText>
                {(defect?.recommendations || []).map((rec, recIndex) => (
                  <ThemedText key={recIndex} style={styles.recommendation}>
                    • {rec}
                  </ThemedText>
                ))}
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const renderProgressSection = () => {
    if (!analysis?.progressPrediction) return null;

    const { progressPrediction } = analysis;

    return (
      <View style={styles.section}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => setExpandedSection(
            expandedSection === 'progress' ? null : 'progress'
          )}
        >
          <View style={styles.sectionTitle}>
            <Ionicons
              name="trending-up"
              size={20}
              color={progressPrediction?.onTrack ?
                theme.colors.success :
                theme.colors.warning
              }
            />
            <ThemedText style={styles.sectionTitleText}>
              Predicție Progres
            </ThemedText>
          </View>
          <Ionicons
            name={expandedSection === 'progress' ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={theme.colors.gray[600]}
          />
        </TouchableOpacity>

        {expandedSection === 'progress' && (
          <View style={styles.sectionContent}>
            <View style={styles.progressInfo}>
              <ThemedText style={styles.progressStatus}>
                Status: {progressPrediction?.onTrack ? 'În Grafic' : 'Posibile Întârzieri'}
              </ThemedText>
              <ThemedText style={styles.progressDate}>
                Data Estimată Finalizare: {progressPrediction?.completionDate ?
                  new Date(progressPrediction.completionDate).toLocaleDateString('ro-RO') :
                  'Nespecificată'
                }
              </ThemedText>
              <ThemedText style={styles.progressConfidence}>
                Încredere Predicție: {progressPrediction?.confidence ?
                  Math.round(progressPrediction.confidence * 100) :
                  0
                }%
              </ThemedText>
            </View>

            {progressPrediction?.potentialDelays?.length > 0 && (
              <View style={styles.delaysSection}>
                <ThemedText style={styles.delaysTitle}>Posibile Întârzieri:</ThemedText>
                {progressPrediction.potentialDelays.map((delay, index) => (
                  <ThemedText key={index} style={styles.delayItem}>
                    • {delay}
                  </ThemedText>
                ))}
              </View>
            )}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <ThemedText style={styles.title}>Analiză AI</ThemedText>
          <View style={styles.qualityScore}>
            <ThemedText style={styles.qualityScoreText}>
              Scor Calitate: {analysis?.qualityScore ? `${analysis.qualityScore}/100` : 'N/A'}
            </ThemedText>
          </View>
        </View>
        
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={onRefreshAnalysis}
        >
          <Ionicons name="refresh" size={20} color={theme.colors.primary[600]} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {renderDefectsSection()}
        {renderProgressSection()}

        {analysis?.recommendations?.length > 0 && (
          <View style={styles.recommendationsContainer}>
            <ThemedText style={styles.recommendationsTitle}>
              💡 Recomandări AI
            </ThemedText>
            {analysis.recommendations.map((rec, index) => (
              <ThemedText key={index} style={styles.recommendationItem}>
                • {rec}
              </ThemedText>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  qualityScore: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qualityScoreText: {
    fontSize: 14,
    color: theme.colors.gray[600],
  },
  refreshButton: {
    padding: 8,
    backgroundColor: theme.colors.primary[50],
    borderRadius: 8,
  },
  content: {
    maxHeight: 500,
  },
  section: {
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: theme.colors.gray[50],
    padding: 12,
    borderRadius: 8,
  },
  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitleText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  sectionContent: {
    padding: 12,
  },
  defectItem: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: theme.colors.gray[50],
    borderRadius: 8,
  },
  defectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  defectType: {
    fontSize: 14,
    fontWeight: '500',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  severityText: {
    fontSize: 12,
    fontWeight: '500',
  },
  defectLocation: {
    fontSize: 13,
    color: theme.colors.gray[600],
    marginBottom: 8,
  },
  recommendation: {
    fontSize: 13,
    color: theme.colors.gray[700],
    marginTop: 4,
  },
  progressInfo: {
    marginBottom: 12,
  },
  progressStatus: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  progressDate: {
    fontSize: 13,
    color: theme.colors.gray[600],
    marginBottom: 4,
  },
  progressConfidence: {
    fontSize: 13,
    color: theme.colors.gray[600],
  },
  delaysSection: {
    marginTop: 8,
  },
  delaysTitle: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  delayItem: {
    fontSize: 13,
    color: theme.colors.gray[700],
    marginBottom: 4,
  },
  recommendationsContainer: {
    padding: 16,
    backgroundColor: theme.colors.secondary[50],
    borderRadius: 12,
  },
  recommendationsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  recommendationItem: {
    fontSize: 14,
    color: theme.colors.gray[700],
    marginBottom: 8,
    lineHeight: 20,
  },
});
