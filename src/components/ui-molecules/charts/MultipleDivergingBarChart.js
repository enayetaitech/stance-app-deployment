/**
 * MultipleDivergingBarChart Component
 * Renders multiple horizontal diverging bars for asymmetry trends using react-native-svg
 */

import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Rect, Line, Text as SvgText } from 'react-native-svg';
import { SmallText } from '../../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { validateGraphData, normalizeGraphData } from '../../../utils/chartRenderer';

const MultipleDivergingBarChart = ({ data, width, height }) => {
  // Normalize data first (handles 1D vs 2D arrays)
  const normalized = normalizeGraphData(data);
  
  // Validate data
  const validation = validateGraphData({ ...normalized, graph_type: 'diverging_horizontal_multiple_bar_graph' });
  if (!validation.valid) {
    return (
      <View style={[styles.errorContainer, { width, height }]}>
        <Ionicons name="alert-circle-outline" size={24} color="#ef4444" />
        <SmallText style={styles.errorText}>{validation.error}</SmallText>
      </View>
    );
  }

  const { magnitude_array, sides, x_vals, unit = '%' } = normalized;

  // Check for mismatched array lengths
  if (magnitude_array.length !== sides.length || magnitude_array.length !== x_vals.length) {
    return (
      <View style={[styles.errorContainer, { width, height }]}>
        <Ionicons name="alert-circle-outline" size={24} color="#ef4444" />
        <SmallText style={styles.errorText}>Invalid chart data</SmallText>
      </View>
    );
  }

  const numBars = magnitude_array.length;
  
  // Layout calculations
  const padding = 60;
  const topPadding = 40;
  const barHeight = 20;
  const barSpacing = 10;
  const centerX = width / 2;
  const maxBarWidth = (width - padding * 2) / 2;
  const totalBarsHeight = numBars * (barHeight + barSpacing);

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
          fontWeight="500"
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
          fontWeight="500"
        >
          Right
        </SvgText>

        {/* Center reference line */}
        <Line
          x1={centerX}
          y1={topPadding}
          x2={centerX}
          y2={topPadding + totalBarsHeight}
          stroke="#d1d5db"
          strokeWidth="2"
          strokeDasharray="4,4"
        />

        {/* Render bars */}
        {magnitude_array.map((magnitude, index) => {
          const side = sides[index];
          const barY = topPadding + index * (barHeight + barSpacing);
          
          // Calculate bar width based on magnitude (assuming max 100%)
          const barWidth = (Math.abs(magnitude) / 100) * maxBarWidth;
          
          // Determine bar position and color
          let barX, barColor;
          if (side === 'left') {
            barX = centerX - barWidth;
            barColor = '#3b82f6'; // Blue
          } else {
            barX = centerX;
            barColor = '#f59e0b'; // Orange
          }

          return (
            <React.Fragment key={index}>
              {/* Bar */}
              <Rect
                x={barX}
                y={barY}
                width={barWidth}
                height={barHeight}
                fill={barColor}
                rx="2"
              />

              {/* Magnitude label on bar */}
              <SvgText
                x={side === 'left' ? barX + barWidth / 2 : barX + barWidth / 2}
                y={barY + barHeight / 2 + 4}
                fontSize="9"
                fill="#ffffff"
                textAnchor="middle"
                fontWeight="500"
              >
                {Math.abs(magnitude).toFixed(1)}{unit}
              </SvgText>

              {/* Date label (y-axis) */}
              <SvgText
                x={padding - 10}
                y={barY + barHeight / 2 + 4}
                fontSize="9"
                fill="#6b7280"
                textAnchor="end"
              >
                {x_vals[index]}
              </SvgText>
            </React.Fragment>
          );
        })}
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

export default MultipleDivergingBarChart;
