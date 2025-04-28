import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';

/**
 * DashedDivider - A responsive dashed line divider component
 * @param {Object} props - Component props
 * @param {Object} [props.style] - Additional styles for the container
 * @param {string} [props.color='#E0E0E0'] - Color of the dashes
 * @param {number} [props.dashWidth=4] - Width of each dash
 * @param {number} [props.dashGap=3] - Gap between dashes
 * @param {number} [props.thickness=1] - Thickness of the dashes
 */
export const DashedDivider = ({ 
  style,
  color = colors.dashedDivider,
  dashWidth = 4,
  dashGap = 3,
  thickness = 1,
}) => {
  const { width } = useWindowDimensions();
  
  const availableWidth = width - 64;
  const numberOfDashes = Math.floor(availableWidth / (dashWidth + dashGap));

  return (
    <View style={[twStyles.row, twStyles["items-center"], style]}>
      {[...Array(numberOfDashes)].map((_, index) => (
        <View
          key={index}
          style={[
            styles.dash,
            {
              width: dashWidth,
              height: thickness,
              backgroundColor: color,
              marginRight: dashGap,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  dash: {
    borderRadius: 0.5,
  },
});

export default DashedDivider; 