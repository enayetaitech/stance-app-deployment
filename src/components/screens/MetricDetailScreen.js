import React, { useState, useMemo, useEffect } from 'react';
import { View, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import GradientLayout from '../layouts/GradientLayout';
import { H2Text, H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { Card } from '../ui-atoms/Card';
import BottomSheet from '../ui-molecules/BottomSheet';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { twStyles } from '../../theme/utils';
import { formatMetricLabel, getAvailableMetrics } from '../../utils/valdCardUtils';
import { renderChart, getChartDimensions } from '../../utils/chartRenderer';
import InteractiveLineChart from '../ui-molecules/charts/InteractiveLineChart';
import { getValdExerciseMetadata } from '../../utils/network';
import { getExerciseDetails, getMetadataCache } from '../../utils/valdExerciseMapper';

const screenWidth = Dimensions.get('window').width;

const MetricDetailScreen = ({ route, navigation }) => {
  const { exerciseName, exerciseData, exerciseId } = route.params;
  
  const [exerciseMetadata, setExerciseMetadata] = useState(null);
  const [selectedMetric, setSelectedMetric] = useState(null);
  const [showMetricSelector, setShowMetricSelector] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState(null);
  
  // Get available metrics (keys with graph_type)
  const availableMetrics = useMemo(() => {
    if (!exerciseData) return [];
    return getAvailableMetrics(exerciseData);
  }, [exerciseData]);
  
  // Fetch exercise metadata
  useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const lookupKey = exerciseId || exerciseName; // Use exerciseName as fallback
        console.log('🔍 MetricDetailScreen - lookupKey:', lookupKey);
        console.log('🔍 MetricDetailScreen - exerciseId:', exerciseId);
        console.log('🔍 MetricDetailScreen - exerciseName:', exerciseName);
        
        // Try to get from cache first
        const cached = getMetadataCache();
        console.log('📦 Cached metadata:', cached ? `${cached.length} entries` : 'NULL');
        
        if (cached && lookupKey) {
          const details = getExerciseDetails(lookupKey, cached);
          console.log('✅ Exercise details from cache:', details);
          setExerciseMetadata(details);
          
          if (details) return; // Found it, no need to fetch from API
        }
        
        // Fetch from API if not cached or not found
        console.log('🔄 Fetching metadata from API...');
        const response = await getValdExerciseMetadata();
        const metadata = response?.valdExerciseMetadata || [];
        console.log(`✅ Fetched ${metadata.length} metadata entries`);
        
        if (metadata.length > 0 && lookupKey) {
          const details = getExerciseDetails(lookupKey, metadata);
          console.log('✅ Exercise details from API:', details);
          setExerciseMetadata(details);
        }
      } catch (error) {
        console.log('❌ Error fetching exercise metadata:', error);
      }
    };
    
    fetchMetadata();
  }, [exerciseId, exerciseName]);
  
  // Initialize selected metric
  useEffect(() => {
    if (availableMetrics.length > 0 && !selectedMetric) {
      setSelectedMetric(availableMetrics[0]);
    }
  }, [availableMetrics]);
  
  // Initialize selected point when metric changes
  React.useEffect(() => {
    if (selectedMetric && selectedMetric.data) {
      const data = selectedMetric.data;
      const lastIndex = (data.x_axis_entities || []).length - 1;
      if (lastIndex >= 0) {
        // Support multiple field naming conventions
        const leftData = data.y_axis_entities_left || data.y_axis_entity_left || data.x_axis_entity_left || [];
        const rightData = data.y_axis_entities_right || data.y_axis_entity_right || data.x_axis_entity_right || [];
        
        setSelectedPoint({
          index: lastIndex,
          date: data.x_axis_entities[lastIndex],
          leftValue: leftData[lastIndex] !== undefined ? leftData[lastIndex] : null,
          rightValue: rightData[lastIndex] !== undefined ? rightData[lastIndex] : null,
        });
      }
    }
  }, [selectedMetric]);
  
  // Get current metric metadata
  const currentMetricMetadata = useMemo(() => {
    if (!exerciseMetadata || !selectedMetric) {
      console.log('⚠️ No metric metadata:', { 
        hasExerciseMetadata: !!exerciseMetadata, 
        hasSelectedMetric: !!selectedMetric 
      });
      return null;
    }
    
    // Find the metric in the exercise metadata
    const metricKey = selectedMetric.key;
    console.log('🔍 Looking for metric:', metricKey);
    console.log('📋 Available metrics in metadata:', exerciseMetadata.metrics?.map(m => m.key));
    
    const metric = exerciseMetadata.metrics?.find(m => 
      m.key === metricKey || 
      m.name.toLowerCase() === metricKey.toLowerCase() ||
      metricKey.toLowerCase().includes(m.key.toLowerCase())
    );
    
    console.log('✅ Found metric metadata:', metric);
    return metric;
  }, [exerciseMetadata, selectedMetric]);
  
  const handleMetricSelect = (metric) => {
    setSelectedMetric(metric);
    setShowMetricSelector(false);
  };
  
  const handlePointSelect = (point) => {
    setSelectedPoint(point);
  };
  
  // Format date for display
  const formatDisplayDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  };
  
  // Check if metric is line chart type
  const isLineChart = selectedMetric && selectedMetric.data && selectedMetric.data.graph_type === 'line';
  const hasLeftRight = selectedMetric && selectedMetric.data && 
    (selectedMetric.data.y_axis_entities_left || selectedMetric.data.y_axis_entity_left || 
     selectedMetric.data.x_axis_entity_left || selectedMetric.data.y_axis_entities_right || 
     selectedMetric.data.y_axis_entity_right || selectedMetric.data.x_axis_entity_right);
  
  const chartWidth = screenWidth - 48;
  
  return (
    <GradientLayout>
      <View style={twStyles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
          <H2Text style={styles.title}>{exerciseName}</H2Text>
        </View>
        
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Metric Selector */}
          {availableMetrics.length > 1 && (
            <TouchableOpacity 
              style={styles.metricSelector}
              onPress={() => setShowMetricSelector(true)}
            >
              <BodyText style={styles.metricLabel}>
                {selectedMetric?.label || 'Select Metric'}
              </BodyText>
              <Ionicons name="chevron-down" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
          
          {/* Selected Date and Values */}
          {isLineChart && hasLeftRight && selectedPoint && (
            <Card style={styles.valuesCard}>
              <SmallText style={styles.dateText}>{formatDisplayDate(selectedPoint.date)}</SmallText>
              
              <View style={styles.valuesRow}>
                {/* Left Value */}
                {selectedPoint.leftValue !== null && selectedPoint.leftValue !== undefined && (
                  <View style={styles.valueColumn}>
                    <SmallText style={styles.valueLabel}>Left</SmallText>
                    <H2Text style={styles.valueNumber}>{Number(selectedPoint.leftValue).toFixed(1)}</H2Text>
                    <SmallText style={styles.valueUnit}>{selectedMetric.data.unit || 'kg'}</SmallText>
                  </View>
                )}
                
                {/* Right Value */}
                {selectedPoint.rightValue !== null && selectedPoint.rightValue !== undefined && (
                  <View style={styles.valueColumn}>
                    <SmallText style={[styles.valueLabel, styles.valueLabelRight]}>Right</SmallText>
                    <H2Text style={styles.valueNumber}>{Number(selectedPoint.rightValue).toFixed(1)}</H2Text>
                    <SmallText style={styles.valueUnit}>{selectedMetric.data.unit || 'kg'}</SmallText>
                  </View>
                )}
              </View>
            </Card>
          )}
          
          {/* Chart */}
          {selectedMetric && selectedMetric.data && (
            <Card style={styles.chartCard}>
              {isLineChart && hasLeftRight ? (
                <InteractiveLineChart
                  data={selectedMetric.data}
                  width={screenWidth - 48}
                  height={320}
                  onPointSelect={handlePointSelect}
                />
              ) : (
                renderChart(
                  selectedMetric.data,
                  getChartDimensions('detail'),
                  { showLegend: true }
                )
              )}
            </Card>
          )}
          
          {/* Exercise Description */}
          {exerciseMetadata && exerciseMetadata.description && (
            <Card style={styles.detailsCard}>
              <H3Text style={styles.sectionTitle}>Exercise Details</H3Text>
              <BodyText style={styles.descriptionText}>
                {exerciseMetadata.description}
              </BodyText>
            </Card>
          )}
          
          {/* Current Metric Details */}
          {currentMetricMetadata && (
            <Card style={styles.detailsCard}>
              <H3Text style={styles.sectionTitle}>Metric Details</H3Text>
              {currentMetricMetadata.description && (
                <BodyText style={styles.descriptionText}>
                  {currentMetricMetadata.description}
                </BodyText>
              )}
            </Card>
          )}
          
          {/* Debug: Show if metadata is null */}
          {!exerciseMetadata && !currentMetricMetadata && (
            <Card style={styles.detailsCard}>
              <H3Text style={styles.sectionTitle}>Debug Info</H3Text>
              <View style={styles.detailRow}>
                <BodyText style={styles.detailLabel}>Exercise ID:</BodyText>
                <BodyText style={[styles.detailValue, { fontSize: 10 }]}>{exerciseId || 'NULL'}</BodyText>
              </View>
              <View style={styles.detailRow}>
                <BodyText style={styles.detailLabel}>Exercise Name:</BodyText>
                <BodyText style={[styles.detailValue, { fontSize: 10 }]}>{exerciseName || 'NULL'}</BodyText>
              </View>
              <View style={styles.detailRow}>
                <BodyText style={styles.detailLabel}>Metadata:</BodyText>
                <BodyText style={styles.detailValue}>Not loaded</BodyText>
              </View>
            </Card>
          )}
          
          {/* Asymmetry Details */}
          {exerciseData && (exerciseData.asymmetry_side || exerciseData.asymmetry_val !== undefined) && (
            <Card style={styles.detailsCard}>
              <H3Text style={styles.sectionTitle}>Asymmetry</H3Text>
              {exerciseData.asymmetry_side && (
                <View style={styles.detailRow}>
                  <BodyText style={styles.detailLabel}>Side:</BodyText>
                  <BodyText style={styles.detailValue}>
                    {exerciseData.asymmetry_side.charAt(0).toUpperCase() + 
                     exerciseData.asymmetry_side.slice(1).toLowerCase()}
                  </BodyText>
                </View>
              )}
              {exerciseData.asymmetry_val !== undefined && (
                <View style={styles.detailRow}>
                  <BodyText style={styles.detailLabel}>Value:</BodyText>
                  <BodyText style={styles.detailValue}>
                    {exerciseData.asymmetry_val.toFixed(1)}%
                  </BodyText>
                </View>
              )}
            </Card>
          )}
        </ScrollView>
      </View>
      
      {/* Metric Selector Bottom Sheet */}
      <BottomSheet
        isVisible={showMetricSelector}
        onClose={() => setShowMetricSelector(false)}
        title="Select Metric"
      >
        <ScrollView style={styles.metricList}>
          {availableMetrics.map((metric) => (
            <TouchableOpacity
              key={metric.key}
              style={[
                styles.metricOption,
                selectedMetric?.key === metric.key && styles.metricOptionSelected,
              ]}
              onPress={() => handleMetricSelect(metric)}
            >
              <BodyText
                style={[
                  styles.metricOptionText,
                  selectedMetric?.key === metric.key && styles.metricOptionTextSelected,
                ]}
              >
                {metric.label}
              </BodyText>
              {selectedMetric?.key === metric.key && (
                <Ionicons name="checkmark" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </ScrollView>
      </BottomSheet>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  title: {
    marginLeft: 16,
    flex: 1,
  },
  metricSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
  },
  metricLabel: {
    fontFamily: fonts.dmSans.medium,
    color: colors.primary,
  },
  valuesCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
    backgroundColor: '#fff',
  },
  dateText: {
    color: colors.tertiary,
    marginBottom: 16,
    fontSize: 14,
  },
  valuesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 8,
  },
  valueColumn: {
    flex: 1,
    alignItems: 'flex-start',
    paddingHorizontal: 8,
  },
  valueLabel: {
    color: '#00a2ff',
    fontSize: 14,
    marginBottom: 8,
    fontFamily: fonts.dmSans.medium,
  },
  valueLabelRight: {
    color: '#ff7a00',
  },
  valueNumber: {
    fontSize: 40,
    fontFamily: fonts.dmSans.bold,
    color: colors.secondary,
    lineHeight: 48,
  },
  valueUnit: {
    fontSize: 16,
    color: colors.tertiary,
    marginTop: 4,
    marginBottom: 8,
  },
  chartCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
  },
  chart: {
    borderRadius: 8,
  },
  detailsCard: {
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 16,
  },
  sectionTitle: {
    marginBottom: 12,
  },
  descriptionText: {
    color: colors.secondary,
    lineHeight: 22,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    color: colors.tertiary,
  },
  detailValue: {
    fontFamily: fonts.dmSans.medium,
    color: colors.secondary,
  },
  metricList: {
    paddingHorizontal: 24,
  },
  metricOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGradient.start,
  },
  metricOptionSelected: {
    backgroundColor: colors.info,
  },
  metricOptionText: {
    fontFamily: fonts.dmSans.regular,
    color: colors.secondary,
  },
  metricOptionTextSelected: {
    fontFamily: fonts.dmSans.medium,
    color: colors.primary,
  },
});

export default MetricDetailScreen;
