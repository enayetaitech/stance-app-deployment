import React from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { Card } from '../ui-atoms/Card';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { extractExerciseValues, findFirstGraph } from '../../utils/valdCardUtils';
import { renderChart, getChartDimensions } from '../../utils/chartRenderer';

const screenWidth = Dimensions.get('window').width;

// Device icons
const deviceIcons = {
  forceframe: require('../../../assets/forceframe.png'),
  forcedeck: require('../../../assets/forcedeck.png'),
  dynamo: require('../../../assets/dynamo.png'),
};

/**
 * BodyMetricCard - Component to display a single body metric matching VALD app UI
 */
const BodyMetricCard = ({
  exerciseName,
  asymmetrySide,
  asymmetryPercentage,
  chartData,
  rawData,
  lastRecordedUtc,
  deviceType = 'forceframe', // Default to forceframe
  onPress,
  style = {},
}) => {
  // Format the date from lastRecordedUtc
  const formatDate = (timestamp) => {
    if (!timestamp) return 'No date'; // Fallback
    
    try {
      const date = new Date(timestamp);
      if (isNaN(date.getTime())) return 'No date';
      
      // Format as DD/MM/YYYY
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', error);
      return 'No date';
    }
  };
  // Extract values using the utility function
  const getExerciseValues = () => {
    if (!rawData) return null;
    
    console.log(`🔍 getExerciseValues for ${exerciseName}:`, {
      hasData: !!rawData.data,
      hasGraph: !!rawData.graph,
      hasGripSqueeze: !!rawData.gripSqueeze,
      dataKeys: rawData.data ? Object.keys(rawData.data) : [],
      graphKeys: rawData.graph ? Object.keys(rawData.graph) : [],
      gripSqueezeKeys: rawData.gripSqueeze ? Object.keys(rawData.gripSqueeze) : [],
      topLevelKeys: Object.keys(rawData).slice(0, 10), // Show first 10 keys
    });
    
    // Dynamo: Check for gripSqueeze structure first
    if (rawData.gripSqueeze) {
      console.log(`✅ Found gripSqueeze structure`);
      return extractExerciseValues(rawData, 'gripSqueeze');
    }
    
    // Priority list of metrics to display (impulse is most common in ForceFrame)
    const metricPriority = ['impulse', 'maxForce', 'avgForce', 'concentricMeanForce', 'concentricMeanPowerBm', 'jumpHeightImpDis', 'peakPowerBm'];
    
    // Try to find a metric from the priority list
    for (const metricKey of metricPriority) {
      // Check in data object (ForceFrame, ForceDeck, Dynamo)
      if (rawData.data && rawData.data[metricKey]) {
        console.log(`✅ Found metric in data: ${metricKey}`);
        return extractExerciseValues(rawData, metricKey);
      }
      // Check in graph object (ForceFrame)
      if (rawData.graph && rawData.graph[metricKey]) {
        console.log(`✅ Found metric in graph: ${metricKey}`);
        return extractExerciseValues(rawData, metricKey);
      }
      // Check as direct property (legacy)
      if (rawData[metricKey]) {
        console.log(`✅ Found metric as direct property: ${metricKey}`);
        return extractExerciseValues(rawData, metricKey);
      }
    }
    
    // Fallback: use any available metric
    if (rawData.data) {
      const firstMetricKey = Object.keys(rawData.data).find(key => {
        const metric = rawData.data[key];
        return metric && (metric.left || metric.right || metric.trial);
      });
      if (firstMetricKey) {
        console.log(`✅ Found fallback metric in data: ${firstMetricKey}`);
        return extractExerciseValues(rawData, firstMetricKey);
      }
    }
    
    if (rawData.graph) {
      const firstGraphKey = Object.keys(rawData.graph).find(key => {
        const graph = rawData.graph[key];
        return graph && graph.graph_type;
      });
      if (firstGraphKey) {
        console.log(`✅ Found fallback metric in graph: ${firstGraphKey}`);
        return extractExerciseValues(rawData, firstGraphKey);
      }
    }
    
    // Legacy fallback: check for direct properties with specific patterns
    const legacyKeys = [
      'graphMaxForce', 'graphAvgForce', 
      'maxOuterLeftForce', 'maxAbLeftForce', 'irGraphJson', 'erGraphJson',
      'max_jump_height_flight_time_graph', 'max_peak_power_bm_graph',
      'max_peak_landing_force_graph', 'max_takeoff_peak_force_graph',
      'graphMaxConcentricMeanPowerByBw'
    ];
    for (const key of legacyKeys) {
      if (rawData[key]) {
        console.log(`✅ Found legacy property: ${key}`);
        return extractExerciseValues(rawData, key);
      }
    }
    
    // Final fallback: find ANY property with graph_type
    for (const [key, value] of Object.entries(rawData)) {
      if (value && typeof value === 'object' && value.graph_type) {
        console.log(`✅ Found property with graph_type: ${key}`);
        return extractExerciseValues(rawData, key);
      }
    }
    
    console.log(`❌ No metric found for ${exerciseName}`);
    return null;
  };
  
  const values = getExerciseValues();
  
  // Debug logging
  console.log(`🔍 BodyMetricCard for ${exerciseName}:`, {
    hasValues: !!values,
    isSingleValue: values?.isSingleValue,
    leftValue: values?.leftValue,
    rightValue: values?.rightValue,
    leftPercentChange: values?.leftPercentChange,
    rightPercentChange: values?.rightPercentChange,
    unit: values?.unit,
  });
  
  // Get primary asymmetry from rawData
  const getPrimaryAsymmetry = () => {
    if (!rawData) return null;
    
    // Priority list of asymmetry metrics (impulse is most common in ForceFrame)
    const asymmetryPriority = ['impulse', 'maxForce', 'avgForce', 'concentricMeanForce'];
    
    // Check data object for asymmetry values
    if (rawData.data) {
      for (const metricKey of asymmetryPriority) {
        const metric = rawData.data[metricKey];
        if (metric && metric.asym && metric.asym.max !== undefined) {
          return {
            value: metric.asym.max,
            side: null, // New structure doesn't have side info in asym
          };
        }
      }
    }
    
    // Legacy: Check for maxAsymmetry (old structure)
    if (rawData.maxAsymmetry) {
      return {
        side: rawData.maxAsymmetry.asymmetry_side,
        value: rawData.maxAsymmetry.asymmetry_val,
      };
    }
    
    // Check for asymmetryMaxOuter (Shoulder ER)
    if (rawData.asymmetryMaxOuter) {
      return {
        side: rawData.asymmetryMaxOuter.asymmetry_side,
        value: rawData.asymmetryMaxOuter.asymmetry_val,
      };
    }
    
    // Check for asymmetryMaxInner (Shoulder IR)
    if (rawData.asymmetryMaxInner) {
      return {
        side: rawData.asymmetryMaxInner.asymmetry_side,
        value: rawData.asymmetryMaxInner.asymmetry_val,
      };
    }
    
    // Fallback to asymmetry from values
    if (values?.asymmetry) {
      return values.asymmetry;
    }
    
    return null;
  };
  
  const primaryAsymmetry = getPrimaryAsymmetry();

  // Get the first graph for rendering
  const firstGraph = findFirstGraph(rawData);
  
  // Format unit for display
  const displayUnit = values?.unit || '';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Card style={[styles.cardContainer, style]}>
        {/* Header Row */}
        <View style={styles.headerRow}>
          <View style={styles.headerLeft}>
            <H3Text style={styles.exerciseName}>{exerciseName}</H3Text>
          </View>
          <Image 
            source={deviceIcons[deviceType] || deviceIcons.forceframe} 
            style={styles.deviceIconInline}
            resizeMode="contain"
          />
        </View>

        {/* Content Row */}
        <View style={styles.contentRow}>
          {/* Left: Max Force Values - For left/right metrics */}
          {values && values.leftValue != null && values.rightValue != null && !values.isSingleValue ? (
            <View style={styles.valuesContainer}>
              <SmallText style={styles.sectionLabel}>Max force</SmallText>
              
              <View style={styles.valuesGrid}>
                {/* Left Value */}
                <View style={styles.valueItem}>
                  <SmallText style={styles.valueLabel}>Left</SmallText>
                  <View style={styles.valueRow}>
                    <H3Text style={styles.valueNumber}>{Number(values.leftValue).toFixed(1)}</H3Text>
                    <BodyText style={styles.valueUnit}>{displayUnit}</BodyText>
                  </View>
                  {values.leftPercentChange != null && (
                    <View style={styles.percentChangeRow}>
                      <Ionicons 
                        name={parseFloat(values.leftPercentChange) >= 0 ? 'arrow-up' : 'arrow-down'} 
                        size={10} 
                        color={parseFloat(values.leftPercentChange) >= 0 ? '#22c55e' : '#ef4444'} 
                      />
                      <SmallText style={[
                        styles.percentChangeText,
                        { color: parseFloat(values.leftPercentChange) >= 0 ? '#22c55e' : '#ef4444' }
                      ]}>
                        {parseFloat(values.leftPercentChange).toFixed(1)}%
                      </SmallText>
                    </View>
                  )}
                </View>
                
                {/* Right Value */}
                <View style={styles.valueItem}>
                  <SmallText style={[styles.valueLabel, styles.valueLabelRight]}>Right</SmallText>
                  <View style={styles.valueRow}>
                    <H3Text style={styles.valueNumber}>{Number(values.rightValue).toFixed(1)}</H3Text>
                    <BodyText style={styles.valueUnit}>{displayUnit}</BodyText>
                  </View>
                  {values.rightPercentChange != null && (
                    <View style={styles.percentChangeRow}>
                      <Ionicons 
                        name={parseFloat(values.rightPercentChange) >= 0 ? 'arrow-up' : 'arrow-down'} 
                        size={10} 
                        color={parseFloat(values.rightPercentChange) >= 0 ? '#22c55e' : '#ef4444'} 
                      />
                      <SmallText style={[
                        styles.percentChangeText,
                        { color: parseFloat(values.rightPercentChange) >= 0 ? '#22c55e' : '#ef4444' }
                      ]}>
                        {parseFloat(values.rightPercentChange).toFixed(1)}%
                      </SmallText>
                    </View>
                  )}
                </View>
              </View>
            </View>
          ) : values && values.isSingleValue && values.singleValue != null ? (
            <View style={styles.valuesContainer}>
              <SmallText style={styles.sectionLabel}>{values.metricLabel || 'Value'}</SmallText>
              <View style={styles.valueRow}>
                <H3Text style={styles.valueNumber}>{Number(values.singleValue).toFixed(1)}</H3Text>
                <BodyText style={styles.valueUnit}>{displayUnit}</BodyText>
              </View>
            </View>
          ) : values ? (
            <View style={styles.valuesContainer}>
              <SmallText style={styles.sectionLabel}>Debug: Values exist but condition failed</SmallText>
              <SmallText style={{ fontSize: 8 }}>
                leftValue: {JSON.stringify(values.leftValue)} | 
                rightValue: {JSON.stringify(values.rightValue)} | 
                isSingleValue: {JSON.stringify(values.isSingleValue)} |
                singleValue: {JSON.stringify(values.singleValue)}
              </SmallText>
            </View>
          ) : (
            <View style={styles.valuesContainer}>
              <SmallText style={styles.sectionLabel}>Debug: No values extracted</SmallText>
            </View>
          )}

          {/* Right: Small Chart */}
          {firstGraph && (
            <View style={styles.chartContainer}>
              {renderChart(
                firstGraph,
                getChartDimensions('card'),
                { 
                  showLegend: false,
                  chartConfig: {
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#ffffff',
                    backgroundGradientFromOpacity: 0,
                    backgroundGradientToOpacity: 0,
                    fillShadowGradient: 'transparent',
                    fillShadowGradientOpacity: 0,
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(0, 122, 204, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, 0)`,
                    style: {
                      borderRadius: 8,
                    },
                    propsForDots: {
                      r: '2.5',
                      strokeWidth: '1.5',
                    },
                    propsForBackgroundLines: {
                      strokeDasharray: '',
                      stroke: '#E5E7EB',
                      strokeWidth: 1,
                    },
                  }
                }
              )}
            </View>
          )}
        </View>

        {/* Footer Row - Asymmetry */}
        {primaryAsymmetry && primaryAsymmetry.value !== undefined && (
          <View style={styles.footerRow}>
            <SmallText style={styles.asymmetryText}>
              Asym: {Math.abs(primaryAsymmetry.value).toFixed(1)}% {primaryAsymmetry.side ? primaryAsymmetry.side.charAt(0).toUpperCase() + primaryAsymmetry.side.slice(1) : ''}
            </SmallText>
            <SmallText style={styles.dateText}>{formatDate(lastRecordedUtc)}</SmallText>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    marginBottom: 4,
    padding: 6,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  headerLeft: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 12,
    color: colors.secondary,
  },
  deviceIconInline: {
    width: 18,
    height: 18,
  },
  badgeContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  deviceBadge: {
    backgroundColor: '#E8E8E8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deviceIcon: {
    width: 16,
    height: 16,
  },
  deviceText: {
    color: colors.secondary,
    fontSize: 10,
    fontFamily: fonts.dmSans.medium,
  },
  contentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 3,
  },
  valuesContainer: {
    flex: 1,
  },
  sectionLabel: {
    color: colors.tertiary,
    fontSize: 9,
    marginBottom: 2,
  },
  valuesGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  valueItem: {
    flexDirection: 'column',
  },
  valueLabel: {
    color: '#00a2ff',
    fontSize: 9,
    marginBottom: 2,
    fontFamily: fonts.dmSans.medium,
  },
  valueLabelRight: {
    color: '#ff7a00',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 2,
  },
  valueNumber: {
    fontSize: 20,
    fontFamily: fonts.dmSans.bold,
    color: colors.secondary,
    lineHeight: 24,
  },
  valueUnit: {
    fontSize: 10,
    color: colors.tertiary,
    fontFamily: fonts.dmSans.regular,
  },
  percentChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 1,
    marginTop: 1,
  },
  percentChangeText: {
    fontSize: 7,
    fontFamily: fonts.dmSans.medium,
  },
  chartContainer: {
    marginLeft: 8,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
    paddingTop: 3,
  },
  asymmetryText: {
    color: colors.tertiary,
    fontSize: 9,
  },
  dateText: {
    color: colors.tertiary,
    fontSize: 9,
  },
});

export default BodyMetricCard;
