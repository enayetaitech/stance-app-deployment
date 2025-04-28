import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { colors } from '../../theme/colors';
/**
 * ProgressRing - Component to display a single progress ring
 */
const ProgressRing = ({ 
  radius = 40, 
  strokeWidth = 8, 
  progress = 75, 
  color = colors.chartColors[0],
  backgroundColor = 'rgba(0, 0, 0, 0.03)',
  index = 0,
  totalRings = 3
}) => {
  // Clamp progress to [0, 100]
  const safeProgress = Math.max(0, Math.min(100, progress));
  // Calculate the radius for each ring to create concentric circles
  const ringSpacing = 4; // Space between rings
  const maxRadius = radius - strokeWidth - 2;
  const ringIndex = index; // Use index directly (outer rings first in the array)
  const actualRadius = maxRadius - ringIndex * (strokeWidth + ringSpacing);
  // Use actualRadius for circumference
  const circumference = 2 * Math.PI * actualRadius;
  const progressOffset = circumference - (safeProgress / 100) * circumference;

  // Debugging output
  console.log(`ProgressRing: progress=${progress}, safeProgress=${safeProgress}, actualRadius=${actualRadius}, circumference=${circumference}, progressOffset=${progressOffset}`);

  return (
    <G rotation="-90" origin={`${radius},${radius}`}>
      {/* Background Circle */}
      <Circle
        cx={radius}
        cy={radius}
        r={actualRadius}
        strokeWidth={strokeWidth}
        stroke={backgroundColor}
        fill="transparent"
      />
      {/* Progress Circle */}
      <Circle
        cx={radius}
        cy={radius}
        r={actualRadius}
        strokeWidth={strokeWidth}
        stroke={color}
        fill="transparent"
        strokeDasharray={circumference}
        strokeDashoffset={progressOffset}
        strokeLinecap="butt"
      />
    </G>
  );
};

/**
 * HealthRings - Component to display multiple health metric rings
 */
const HealthRings = ({ 
  size = 120, 
  strokeWidth = 8,
  rings = []
}) => {
  // Add padding to prevent clipping
  const svgSize = size + strokeWidth * 4;
  const radius = svgSize / 2;
  
  // Reverse the rings array to make the first ring the outermost
  const reversedRings = [...rings].reverse();
  
  return (
    <View style={styles.ringsContainer}>
      <Svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
        {reversedRings.map((ring, index) => (
          <ProgressRing
            key={index}
            radius={radius}
            strokeWidth={strokeWidth}
            progress={ring.progress}
            color={ring.color}
            index={index}
            totalRings={rings.length}
          />
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  ringsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  }
});

export default HealthRings; 