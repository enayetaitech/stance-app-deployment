/**
 * DivergingBarChart Component
 * Renders single horizontal diverging bar for asymmetry snapshots using react-native-svg
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { SmallText } from '../../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { validateGraphData } from '../../../utils/chartRenderer';

const DivergingBarChart = ({ data, width, height }) => {
  // Validate data
  const validation = validateGraphData({ ...data, graph_type: 'diverging_horizontal_bar_graph' });
  if (!validation.valid) {
    return (
      <View style={[styles.errorContainer, { width, height }]}>
        <Ionicons name="alert-circle-outline" size={24} color="#ef4444" />
        <SmallText style={styles.errorText}>{validation.error}</SmallText>
      </View>
    );
  }

  const { magnitude, side, x_value, unit = '%' } = data;

  // Layout calculations
  const padding = 40;
  const barHeight = 30;
  const centerX = width / 2;
  const centerY = height / 2 - 10;
  const maxBarWidth = (width - padding * 2) / 2;

  // Calculate bar width based on magnitude (assuming max 100%)
  const barWidth = (Math.abs(magnitude) / 100) * maxBarWidth;

  // Determine bar position and color
  let barX, barColor;
  if (side === 'left') {
    barX = centerX - barWidth;
    barColor = '#3b82f6'; // Blue
  } else if (side === 'right') {
    barX = centerX;
    barColor = '#f59e0b'; // Orange
  } else {
    // Equal case
    barX = centerX;
    barWidth = 0;
    barColor = '#6b7280'; // Gray
  }

  return (
    <View style={styles.container}>
      <Svg width={width} height={height}>
        {/* Left label */}
        <SvgText
          x={padding}
          y={20}
          fontSize="10"
          fill="#6b7280"
          textAnchor="start"
        >
          Left
        </SvgText>

        {/* Right label */}
        <SvgText
          x={width - padding}
          y={20}
          fontSize="10"
          fill="#6b7280"
          textAnchor="end"
        >
          Right
        </SvgText>

        {/* Center reference line */}
        <Line
          x1={centerX}
          y1={centerY - barHeight / 2 - 5}
          x2={centerX}
          y2={centerY + barHeight / 2 + 5}
          stroke="#d1d5db"
          strokeWidth="2"
          strokeDasharray="4,4"
        />

        {/* Bar */}
        {side !== 'equal' && (
          <Rect
            x={barX}
            y={centerY - barHeight / 2}
            width={barWidth}
            height={barHeight}
            fill={barColor}
            rx="3"
          />
        )}

        {/* Magnitude label */}
        {side === 'equal' ? (
          <SvgText
            x={centerX}
            y={centerY + 5}
            fontSize="11"
            fill="#6b7280"
            textAnchor="middle"
            fontWeight="500"
          >
            Equal (0{unit})
          </SvgText>
        ) : (
          <SvgText
            x={side === 'left' ? barX + barWidth / 2 : barX + barWidth / 2}
            y={centerY + 5}
            fontSize="11"
            fill="#ffffff"
            textAnchor="middle"
            fontWeight="500"
          >
            {Math.abs(magnitude).toFixed(1)}{unit}
          </SvgText>
        )}

        {/* Date label */}
        {x_value && (
          <SvgText
            x={centerX}
            y={height - 10}
            fontSize="10"
            fill="#6b7280"
            textAnchor="middle"
          >
            {x_value}
          </SvgText>
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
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
});

export default DivergingBarChart;
