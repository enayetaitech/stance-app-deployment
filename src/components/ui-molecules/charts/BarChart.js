/**
 * BarChart Component
 * Renders vertical bar charts for single-value metrics using react-native-chart-kit
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { BarChart as RNBarChart } from 'react-native-chart-kit';
import { SmallText } from '../../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { validateGraphData, filterInvalidValues } from '../../../utils/chartRenderer';

const BarChart = ({ data, width, height, showLegend = true }) => {
  // Validate data
  const validation = validateGraphData({ ...data, graph_type: 'bar' });
  if (!validation.valid) {
    return (
      <View style={[styles.errorContainer, { width, height }]}>
        <Ionicons name="alert-circle-outline" size={24} color="#ef4444" />
        <SmallText style={styles.errorText}>{validation.error}</SmallText>
      </View>
    );
  }

  // Check if we have grouped data (left/right) or single dataset
  const hasGroupedData = data.y_axis_entity_left !== undefined || data.y_axis_entity_right !== undefined;
  
  // Filter invalid values
  const leftData = hasGroupedData 
    ? filterInvalidValues(data.y_axis_entity_left || []) 
    : filterInvalidValues(data.y_axis_entities || []);
  const rightData = hasGroupedData 
    ? filterInvalidValues(data.y_axis_entity_right || []) 
    : [];

  // If no valid data after filtering, show error
  if (leftData.length === 0 && rightData.length === 0) {
    return (
      <View style={[styles.errorContainer, { width, height }]}>
        <Ionicons name="alert-circle-outline" size={24} color="#ef4444" />
        <SmallText style={styles.errorText}>No chart data available</SmallText>
      </View>
    );
  }

  // Use labels as-is without formatting
  const labels = data.x_axis_entities || [];

  // Format x-axis labels function
  const formatXLabel = (label) => {
    if (!label) return '';
    
    // If it's a date string, format it
    if (typeof label === 'string' && (label.includes('-') || label.includes('/'))) {
      const date = new Date(label);
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      }
    }
    // Otherwise return as-is but truncate if too long
    return label.length > 10 ? label.substring(0, 10) : label;
  };

  // Chart configuration
  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, // Blue #3b82f6
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity * 0.7})`,
    style: {
      borderRadius: 3,
    },
    barPercentage: 0.7,
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#e5e7eb',
      strokeWidth: 1,
    },
    propsForLabels: {
      fontSize: 10,
    },
  };

  // Prepare chart data - ensure both datasets exist for grouped data
  const chartData = {
    labels,
    datasets: hasGroupedData
      ? [
          {
            data: leftData.length > 0 ? leftData : rightData.map(() => 0),
            color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, // Blue
          },
          {
            data: rightData.length > 0 ? rightData : leftData.map(() => 0),
            color: (opacity = 1) => `rgba(245, 158, 11, ${opacity})`, // Orange #f59e0b
          },
        ]
      : [
          {
            data: leftData,
            color: (opacity = 1) => `rgba(59, 130, 246, ${opacity})`, // Blue
          },
        ],
  };

  return (
    <View style={styles.container}>
      <RNBarChart
        data={chartData}
        width={width}
        height={height}
        chartConfig={chartConfig}
        withInnerLines={true}
        withHorizontalLabels={true}
        withVerticalLabels={true}
        showBarTops={false}
        fromZero={true}
        yAxisSuffix={data.unit ? ` ${data.unit}` : ''}
        formatXLabel={formatXLabel}
        style={styles.chart}
      />
      {showLegend && hasGroupedData && (
        <View style={styles.legendContainer}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#3b82f6' }]} />
            <SmallText style={styles.legendText}>Left</SmallText>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: '#f59e0b' }]} />
            <SmallText style={styles.legendText}>Right</SmallText>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  chart: {
    borderRadius: 8,
  },
  errorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 8,
    color: '#ef4444',
    textAlign: 'center',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 10,
    color: '#6b7280',
  },
});

export default BarChart;
