/**
 * Chart Renderer Utility
 * Centralized chart selection and rendering logic for VALD metrics
 */

import React from 'react';
import { Dimensions, View, StyleSheet } from 'react-native';
import { SmallText } from '../components/ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';

/**
 * Normalize graph data to handle different field name conventions
 * Handles x_vals vs x_axis_entities and 1D vs 2D array formats
 */
export function normalizeGraphData(graphData) {
  if (!graphData) return null;
  
  const normalized = { ...graphData };

  // Handle x-axis field variations
  if (graphData.x_vals && !graphData.x_axis_entities) {
    normalized.x_axis_entities = graphData.x_vals;
  }

  // Handle 2D array formats for diverging bars - extract first array
  if (graphData.magnitude_array && Array.isArray(graphData.magnitude_array[0])) {
    normalized.magnitude_array = graphData.magnitude_array[0];
  }

  if (graphData.sides && Array.isArray(graphData.sides[0])) {
    normalized.sides = graphData.sides[0];
  }

  // Handle single value formats
  if (
    graphData.x_axis_entity !== undefined &&
    graphData.y_axis_entity !== undefined &&
    !graphData.x_axis_entities &&
    !graphData.y_axis_entities
  ) {
    normalized.x_axis_entities = [String(graphData.y_axis_entity)];
    normalized.y_axis_entities = [Number(graphData.x_axis_entity)];
  }

  // Handle alternative y-axis field names
  if (!graphData.y_axis_entities && !graphData.y_axis_entity_left && !graphData.y_axis_entity_right &&
      !graphData.x_axis_entity_left && !graphData.x_axis_entity_right &&
      !graphData.y_axis_entities_left && !graphData.y_axis_entities_right) {
    if (graphData.y_vals) normalized.y_axis_entities = graphData.y_vals;
    else if (graphData.values) normalized.y_axis_entities = graphData.values;
  }

  return normalized;
}

/**
 * Error messages for chart rendering
 */
const ERROR_MESSAGES = {
  UNKNOWN_CHART_TYPE: 'Unknown chart type',
  NO_DATA: 'No chart data available',
  INVALID_DATA: 'Invalid chart data',
  RENDER_ERROR: 'Unable to render chart',
};

/**
 * Validate graph data structure based on graph_type
 * Returns { valid: boolean, error?: string }
 */
export function validateGraphData(graphData) {
  if (!graphData) {
    return { valid: false, error: ERROR_MESSAGES.NO_DATA };
  }

  if (!graphData.graph_type) {
    return { valid: false, error: ERROR_MESSAGES.UNKNOWN_CHART_TYPE };
  }

  switch (graphData.graph_type) {
    case 'bar':
    case 'line':
      if (!graphData.x_axis_entities || graphData.x_axis_entities.length === 0) {
        return { valid: false, error: ERROR_MESSAGES.INVALID_DATA };
      }
      if (!graphData.y_axis_entities && !graphData.y_axis_entity_left && !graphData.y_axis_entity_right &&
          !graphData.x_axis_entity_left && !graphData.x_axis_entity_right &&
          !graphData.y_axis_entities_left && !graphData.y_axis_entities_right) {
        return { valid: false, error: ERROR_MESSAGES.INVALID_DATA };
      }
      break;

    case 'diverging_horizontal_bar_graph':
      if (graphData.magnitude === undefined || !graphData.side) {
        return { valid: false, error: ERROR_MESSAGES.INVALID_DATA };
      }
      break;

    case 'diverging_horizontal_multiple_bar_graph':
      if (!graphData.magnitude_array || !graphData.sides || !graphData.x_vals) {
        return { valid: false, error: ERROR_MESSAGES.INVALID_DATA };
      }
      break;

    default:
      return { valid: false, error: ERROR_MESSAGES.UNKNOWN_CHART_TYPE };
  }

  return { valid: true };
}

/**
 * Filter invalid values (null, undefined, NaN) from arrays
 */
export function filterInvalidValues(data) {
  if (!Array.isArray(data)) return data;
  
  return data.filter(value => {
    return value !== null && 
           value !== undefined && 
           !Number.isNaN(value);
  });
}

/**
 * Format date labels as "MMM DD" (e.g., "Aug 21")
 */
export function formatDateLabel(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return dateStr;
  
  let clean = dateStr;
  if (clean.includes('T')) clean = clean.split('T')[0];
  else if (clean.includes(' ')) clean = clean.split(' ')[0];
  
  const d = new Date(clean);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  
  return dateStr;
}

/**
 * Get chart dimensions based on context
 */
export function getChartDimensions(context) {
  switch (context) {
    case 'card':
      return { width: 180, height: 120 };
    case 'detail':
      const screenWidth = Dimensions.get('window').width;
      return { width: screenWidth - 48, height: 320 };
    default:
      return { width: 350, height: 250 };
  }
}

/**
 * Error display component
 */
const ErrorMessage = ({ text }) => (
  <View style={styles.errorContainer}>
    <Ionicons name="alert-circle-outline" size={24} color="#ef4444" />
    <SmallText style={styles.errorText}>{text}</SmallText>
  </View>
);

/**
 * Chart Error Boundary
 */
export class ChartErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Chart rendering error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorMessage text={ERROR_MESSAGES.RENDER_ERROR} />;
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 8,
    color: '#ef4444',
    textAlign: 'center',
  },
});

export { ERROR_MESSAGES };

// Import chart components
import { LineChart } from 'react-native-chart-kit';
import BarChart from '../components/ui-molecules/charts/BarChart';
import DivergingBarChart from '../components/ui-molecules/charts/DivergingBarChart';
import MultipleDivergingBarChart from '../components/ui-molecules/charts/MultipleDivergingBarChart';

/**
 * Render appropriate chart based on graph_type
 * @param {Object} graphData - The graph data with graph_type field
 * @param {Object} dimensions - { width, height }
 * @param {Object} options - { showLegend, chartConfig }
 * @returns {React.Component} Chart component or error message
 */
export function renderChart(graphData, dimensions, options = {}) {
  if (!graphData || !graphData.graph_type) {
    return <ErrorMessage text={ERROR_MESSAGES.UNKNOWN_CHART_TYPE} />;
  }

  const normalized = normalizeGraphData(graphData);
  const { width, height } = dimensions;
  const { showLegend = true, chartConfig } = options;

  // Wrap in error boundary
  return (
    <ChartErrorBoundary>
      {(() => {
        switch (normalized.graph_type) {
          case 'line':
            return renderLineChart(normalized, width, height, chartConfig);
          
          case 'bar':
            return <BarChart data={normalized} width={width} height={height} showLegend={showLegend} />;
          
          case 'diverging_horizontal_bar_graph':
            return <DivergingBarChart data={normalized} width={width} height={height} />;
          
          case 'diverging_horizontal_multiple_bar_graph':
            return <MultipleDivergingBarChart data={normalized} width={width} height={height} />;
          
          default:
            return <ErrorMessage text={`${ERROR_MESSAGES.UNKNOWN_CHART_TYPE}: ${normalized.graph_type}`} />;
        }
      })()}
    </ChartErrorBoundary>
  );
}

/**
 * Helper function to render LineChart with proper configuration
 */
function renderLineChart(data, width, height, customConfig) {
  const leftColor = (opacity = 1) => `rgba(0, 122, 204, ${opacity})`;
  const rightColor = (opacity = 1) => `rgba(230, 92, 0, ${opacity})`;

  // Determine if this is for card view (small) or detail view (large)
  const isCardView = width <= 200;

  // Format x-axis labels for detail view only
  const formatXLabel = (label) => {
    if (!label || isCardView) return '';
    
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

  const chartConfig = customConfig || {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: leftColor,
    labelColor: (opacity = 1) => isCardView ? `rgba(0, 0, 0, 0)` : `rgba(0, 0, 0, ${opacity * 0.7})`,
    style: {
      borderRadius: 8,
    },
    propsForDots: {
      r: isCardView ? '0' : '4',
      strokeWidth: '2',
    },
    propsForBackgroundLines: {
      strokeDasharray: '',
      stroke: '#e5e7eb',
      strokeWidth: 1,
    },
  };

  // Prepare chart data
  const chartData = {
    labels: data.x_axis_entities || [],
    datasets: [],
  };

  // Handle left/right data - ensure we include datasets even if one is empty
  // Support multiple field naming conventions:
  // - y_axis_entities_left/right (some ForceFrame data)
  // - x_axis_entity_left/right (other ForceFrame data)  
  // - y_axis_entity_left/right (ForceDeck converted data)
  if (data.y_axis_entity_left !== undefined || data.y_axis_entity_right !== undefined || 
      data.x_axis_entity_left !== undefined || data.x_axis_entity_right !== undefined ||
      data.y_axis_entities_left !== undefined || data.y_axis_entities_right !== undefined) {
    const leftData = data.y_axis_entities_left || data.x_axis_entity_left || data.y_axis_entity_left || [];
    const rightData = data.y_axis_entities_right || data.x_axis_entity_right || data.y_axis_entity_right || [];
    
    // Add left dataset if it has data OR if right has data (to maintain structure)
    if (leftData.length > 0 || rightData.length > 0) {
      chartData.datasets.push({
        data: leftData.length > 0 ? leftData : rightData.map(() => 0),
        color: leftColor,
        strokeWidth: 2,
        withDots: !isCardView,
      });
    }
    
    // Add right dataset if it has data
    if (rightData.length > 0) {
      chartData.datasets.push({
        data: rightData,
        color: rightColor,
        strokeWidth: 2,
        withDots: !isCardView,
      });
    }
  } else if (data.y_axis_entities) {
    chartData.datasets.push({
      data: data.y_axis_entities,
      color: leftColor,
      strokeWidth: 2,
      withDots: !isCardView,
    });
  }

  if (chartData.datasets.length === 0) {
    return <ErrorMessage text={ERROR_MESSAGES.NO_DATA} />;
  }

  return (
    <LineChart
      data={chartData}
      width={width}
      height={height}
      chartConfig={chartConfig}
      withInnerLines={true}
      withOuterLines={!isCardView}
      withHorizontalLabels={!isCardView}
      withVerticalLabels={!isCardView}
      withDots={!isCardView}
      withShadow={false}
      transparent={true}
      bezier={!isCardView}
      segments={isCardView ? 4 : 5}
      formatXLabel={formatXLabel}
      yAxisInterval={1}
      style={{ borderRadius: 8, paddingRight: isCardView ? 0 : undefined }}
    />
  );
}
