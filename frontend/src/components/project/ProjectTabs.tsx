import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { theme } from '@/src/theme';
import ProjectOverview from './ProjectOverview';
import ProjectDocuments from './ProjectDocuments';
import ProjectMaterials from './ProjectMaterials';
import ProjectMarketplace from './ProjectMarketplace';
import ProjectMonitoring from './ProjectMonitoring';

interface Props {
  project: any;
}

type TabId = 'overview' | 'documents' | 'materials' | 'marketplace' | 'monitoring';

export default function ProjectTabs({ project }: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('overview');

  const tabs = [
    { id: 'overview' as TabId, label: 'Overview', icon: '📊' },
    { id: 'documents' as TabId, label: 'Documents', icon: '📄' },
    { id: 'materials' as TabId, label: 'Materials', icon: '🏗️' },
    { id: 'marketplace' as TabId, label: 'Bidding', icon: '💰' },
    { id: 'monitoring' as TabId, label: 'Progress', icon: '📸' },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <ProjectOverview project={project} />;
      case 'documents':
        return <ProjectDocuments project={project} />;
      case 'materials':
        return <ProjectMaterials project={project} />;
      case 'marketplace':
        return <ProjectMarketplace project={project} />;
      case 'monitoring':
        return <ProjectMonitoring project={project} />;
      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      {/* Tabs Header */}
      <View style={styles.tabsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsScroll}
        >
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.id}
              style={[styles.tab, activeTab === tab.id && styles.tabActive]}
              onPress={() => setActiveTab(tab.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.tabIcon}>{tab.icon}</Text>
              <Text style={[styles.tabLabel, activeTab === tab.id && styles.tabLabelActive]}>
                {tab.label}
              </Text>
              {activeTab === tab.id && <View style={styles.tabIndicator} />}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Tab Content */}
      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {renderContent()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.secondary,
  },
  tabsContainer: {
    backgroundColor: theme.colors.background.primary,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border.light,
  },
  tabsScroll: {
    paddingHorizontal: theme.spacing.md,
  },
  tab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    marginHorizontal: theme.spacing.xs,
    borderRadius: theme.borderRadius.lg,
    position: 'relative',
  },
  tabActive: {
    backgroundColor: theme.colors.primary[50],
  },
  tabIcon: {
    fontSize: 18,
    marginRight: theme.spacing.xs,
  },
  tabLabel: {
    fontSize: theme.typography.sizes.sm,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  tabLabelActive: {
    color: theme.colors.primary[700],
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: theme.colors.primary[500],
    borderTopLeftRadius: theme.borderRadius.sm,
    borderTopRightRadius: theme.borderRadius.sm,
  },
  content: {
    flex: 1,
  },
});
