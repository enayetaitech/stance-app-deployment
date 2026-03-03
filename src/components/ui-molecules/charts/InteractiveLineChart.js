/**
 * InteractiveLineChart Component
 * Custom interactive line chart with touch handling for VALD metrics
 * Features: vertical line indicator, point selection, value updates
 */

import React, { useState } from 'react';
import { View, StyleSheet, PanResponder } from 'react-native';
import Svg, { Line, Circle, Path, Text as SvgText, G, Rect } from 'react-native-svg';

const InteractiveLineChart = ({ data, width, height, onPointSelect }) => {
  const [selectedIndex, setSelectedIndex] = useState(data.x_axis_entities.length - 1); // Default to last point

  // Layout calculations
  const padding = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Get data arrays - support multiple field naming conventions
  const leftData = data.y_axis_entities_left || data.y_axis_entity_left || data.x_axis_entity_left || [];
  const rightData = data.y_axis_entities_right || data.y_axis_entity_right || data.x_axis_entity_right || [];
  const labels = data.x_axis_entities || [];
  const hasLeftData = leftData.length > 0;
  const hasRightData = rightData.length > 0;

  // Calculate scales
  const allValues = [...leftData, ...rightData].filter(v => v !== null && v !== undefined);
  const minValue = Math.min(...allValues);
  const maxValue = Math.max(...allValues);
  const valueRange = maxValue - minValue;
  const yMin = Math.floor(minValue - valueRange * 0.1);
  const yMax = Math.ceil(maxValue + valueRange * 0.1);
  const yRange = yMax - yMin;

  // Scale functions
  const xScale = (index) => padding.left + (index / (labels.length - 1)) * chartWidth;
  const yScale = (value) => padding.top + chartHeight - ((value - yMin) / yRange) * chartHeight;

  // Generate path for line
  const generatePath = (dataArray) => {
    if (!dataArray || dataArray.length === 0) return '';
    
    let path = '';
    dataArray.forEach((value, index) => {
      if (value !== null && value !== undefined) {
        const x = xScale(index);
        const y = yScale(value);
        if (index === 0) {
          path += `M ${x} ${y}`;
        } else {
          path += ` L ${x} ${y}`;
        }
      }
    });
    return path;
  };

  // Generate gridlines
  const gridlines = [];
  const numGridlines = 5;
  for (let i = 0; i <= numGridlines; i++) {
    const y = padding.top + (i / numGridlines) * chartHeight;
    const value = yMax - (i / numGridlines) * yRange;
    gridlines.push({ y, value });
  }

  // Pan responder for touch handling
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => handleTouch(evt.nativeEvent.locationX),
    onPanResponderMove: (evt) => handleTouch(evt.nativeEvent.locationX),
  });

  const handleTouch = (touchX) => {
    // Find nearest data point
    let nearestIndex = 0;
    let minDistance = Infinity;
    
    labels.forEach((_, index) => {
      const x = xScale(index);
      const distance = Math.abs(touchX - x);
      if (distance < minDistance) {
        minDistance = distance;
        nearestIndex = index;
      }
    });

    if (nearestIndex !== selectedIndex) {
      setSelectedIndex(nearestIndex);
      if (onPointSelect) {
        onPointSelect({
          index: nearestIndex,
          date: labels[nearestIndex],
          leftValue: leftData[nearestIndex],
          rightValue: rightData[nearestIndex],
        });
      }
    }
  };

  // Format date for x-axis
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
  };

  const selectedX = xScale(selectedIndex);

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      <Svg width={width} height={height}>
        {/* Gridlines */}
        {gridlines.map((grid, index) => (
          <G key={`grid-${index}`}>
            <Line
              x1={padding.left}
              y1={grid.y}
              x2={width - padding.right}
              y2={grid.y}
              stroke="#e5e7eb"
              strokeWidth="1"
              strokeDasharray="4,4"
            />
            <SvgText
              x={padding.left - 10}
              y={grid.y + 4}
              fontSize="10"
              fill="#6b7280"
              textAnchor="end"
            >
              {Math.round(grid.value)}
            </SvgText>
          </G>
        ))}

        {/* X-axis labels */}
        {labels.map((label, index) => (
          <SvgText
            key={`label-${index}`}
            x={xScale(index)}
            y={height - padding.bottom + 20}
            fontSize="10"
            fill="#6b7280"
            textAnchor="middle"
          >
            {formatDate(label)}
          </SvgText>
        ))}

        {/* Left line */}
        {hasLeftData && (
          <Path
            d={generatePath(leftData)}
            stroke="#007acc"
            strokeWidth="2"
            fill="none"
          />
        )}

        {/* Right line */}
        {hasRightData && (
          <Path
            d={generatePath(rightData)}
            stroke="#e65c00"
            strokeWidth="2"
            fill="none"
          />
        )}

        {/* All data points */}
        {hasLeftData && leftData.map((value, index) => {
          if (value === null || value === undefined) return null;
          return (
            <Circle
              key={`left-dot-${index}`}
              cx={xScale(index)}
              cy={yScale(value)}
              r={index === selectedIndex ? 6 : 4}
              fill={index === selectedIndex ? '#007acc' : '#ffffff'}
              stroke="#007acc"
              strokeWidth="2"
            />
          );
        })}

        {hasRightData && rightData.map((value, index) => {
          if (value === null || value === undefined) return null;
          return (
            <Circle
              key={`right-dot-${index}`}
              cx={xScale(index)}
              cy={yScale(value)}
              r={index === selectedIndex ? 6 : 4}
              fill={index === selectedIndex ? '#e65c00' : '#ffffff'}
              stroke="#e65c00"
              strokeWidth="2"
            />
          );
        })}

        {/* Vertical indicator line */}
        <Line
          x1={selectedX}
          y1={padding.top}
          x2={selectedX}
          y2={height - padding.bottom}
          stroke="#d1d5db"
          strokeWidth="1"
          strokeDasharray="4,4"
        />
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
  },
});

export default InteractiveLineChart;
