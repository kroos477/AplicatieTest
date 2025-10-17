import React from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { ThemedText } from '@/components/themed-text';
import Svg, { Line, Circle, Text as SvgText, Defs, LinearGradient, Stop, Path } from 'react-native-svg';
import { theme } from '@/src/theme';

interface BudgetAnalyticsProps {
  budgetData?: {
    totalEstimated: number;
    totalSpent: number;
    monthlySpending: Array<{
      month: string;
      amount: number;
    }>;
    categories: Array<{
      name: string;
      amount: number;
      percentage: number;
    }>;
  };
  onViewDetails?: () => void;
}

export default function BudgetAnalytics({ budgetData, onViewDetails }: BudgetAnalyticsProps) {
  if (!budgetData) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color={theme.colors.primary[600]} />
      </View>
    );
  }

  const chartData = {
    labels: budgetData.monthlySpending?.map(item => item.month) ?? [],
    datasets: [{
      data: budgetData.monthlySpending?.map(item => item.amount) ?? []
    }]
  };

  const spendingPercentage = budgetData.totalEstimated > 0 
    ? (budgetData.totalSpent / budgetData.totalEstimated) * 100 
    : 0;
  const isOverBudget = spendingPercentage > 100;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Analiză Buget</ThemedText>
        {onViewDetails && (
          <TouchableOpacity onPress={onViewDetails}>
            <ThemedText style={styles.viewAll}>Detalii</ThemedText>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.summaryContainer}>
        <View style={styles.summaryItem}>
          <ThemedText style={styles.summaryLabel}>Total Estimat</ThemedText>
          <ThemedText style={styles.summaryValue}>
            {new Intl.NumberFormat('ro-RO', {
              style: 'currency',
              currency: 'RON',
              maximumFractionDigits: 0,
            }).format(budgetData.totalEstimated)}
          </ThemedText>
        </View>

        <View style={styles.summaryItem}>
          <ThemedText style={styles.summaryLabel}>Cheltuit</ThemedText>
          <ThemedText style={[
            styles.summaryValue,
            isOverBudget && styles.overBudget
          ]}>
            {new Intl.NumberFormat('ro-RO', {
              style: 'currency',
              currency: 'RON',
              maximumFractionDigits: 0,
            }).format(budgetData.totalSpent)}
          </ThemedText>
        </View>

        <View style={styles.summaryItem}>
          <ThemedText style={styles.summaryLabel}>Progres</ThemedText>
          <ThemedText style={[
            styles.summaryValue,
            isOverBudget && styles.overBudget
          ]}>
            {spendingPercentage.toFixed(1)}%
          </ThemedText>
        </View>
      </View>

      <View style={styles.chartContainer}>
        <CustomLineChart
          data={chartData.datasets[0].data}
          labels={chartData.labels}
          width={320}
          height={180}
        />
      </View>

      <View style={styles.categoriesContainer}>
        <ThemedText style={styles.categoriesTitle}>Top Categorii Cheltuieli</ThemedText>
        {budgetData.categories.map((category, index) => (
          <View key={index} style={styles.categoryItem}>
            <View style={styles.categoryHeader}>
              <ThemedText style={styles.categoryName}>{category.name}</ThemedText>
              <ThemedText style={styles.categoryAmount}>
                {new Intl.NumberFormat('ro-RO', {
                  style: 'currency',
                  currency: 'RON',
                  maximumFractionDigits: 0,
                }).format(category.amount)}
              </ThemedText>
            </View>
            <View style={styles.progressBarContainer}>
              <View 
                style={[
                  styles.progressBar,
                  { width: `${category.percentage}%` }
                ]} 
              />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

interface CustomLineChartProps {
  data: number[];
  labels: string[];
  width: number;
  height: number;
}

function CustomLineChart({ data, labels, width, height }: CustomLineChartProps) {
  if (!data || data.length === 0) {
    return (
      <View style={[styles.chart, { width, height, justifyContent: 'center', alignItems: 'center' }]}>
        <ThemedText>No data available</ThemedText>
      </View>
    );
  }

  const maxValue = Math.max(...data);
  const minValue = Math.min(...data);
  const range = maxValue - minValue || 1;

  const padding = 20;
  const chartWidth = width - (padding * 2);
  const chartHeight = height - (padding * 2);

  const points = data.map((value, index) => {
    const x = padding + (index * (chartWidth / (data.length - 1)));
    const y = padding + ((maxValue - value) * (chartHeight / range));
    return `${x},${y}`;
  }).join(' ');

  const linePath = `M ${points}`;

  return (
    <Svg width={width} height={height} style={styles.chart}>
      <Defs>
        <LinearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor={theme.colors.primary[500]} />
          <Stop offset="100%" stopColor={theme.colors.primary[300]} />
        </LinearGradient>
      </Defs>

      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
        <Line
          key={`horizontal-${ratio}`}
          x1={padding}
          y1={padding + (ratio * chartHeight)}
          x2={width - padding}
          y2={padding + (ratio * chartHeight)}
          stroke={theme.colors.gray[200]}
          strokeWidth="1"
        />
      ))}

      {/* Chart line */}
      <Path
        d={linePath}
        fill="none"
        stroke="url(#lineGradient)"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />

      {/* Data points */}
      {data.map((value, index) => {
        const x = padding + (index * (chartWidth / (data.length - 1)));
        const y = padding + ((maxValue - value) * (chartHeight / range));
        return (
          <Circle
            key={`point-${index}`}
            cx={x}
            cy={y}
            r="4"
            fill={theme.colors.primary[500]}
          />
        );
      })}

      {/* X-axis labels */}
      {labels.map((label, index) => {
        const x = padding + (index * (chartWidth / (labels.length - 1)));
        return (
          <SvgText
            key={`label-${index}`}
            x={x}
            y={height - 5}
            textAnchor="middle"
            fontSize="10"
            fill={theme.colors.gray[600]}
          >
            {label}
          </SvgText>
        );
      })}
    </Svg>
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
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 200,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  viewAll: {
    color: theme.colors.primary[600],
    fontSize: 14,
    fontWeight: '500',
  },
  summaryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.colors.gray[600],
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.gray[900],
  },
  overBudget: {
    color: theme.colors.error,
  },
  chartContainer: {
    marginBottom: 24,
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  categoriesContainer: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.gray[200],
    paddingTop: 16,
  },
  categoriesTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  categoryItem: {
    marginBottom: 12,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  categoryName: {
    fontSize: 14,
    color: theme.colors.gray[700],
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.gray[900],
  },
  progressBarContainer: {
    height: 4,
    backgroundColor: theme.colors.gray[100],
    borderRadius: 2,
  },
  progressBar: {
    height: '100%',
    backgroundColor: theme.colors.primary[500],
    borderRadius: 2,
  },
});
