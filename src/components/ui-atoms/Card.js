import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';

/**
 * Card - Container component with shadow and rounded corners
 */
export const Card = ({ children, style, ...props }) => {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
};

/**
 * ContentContainer - Container for screen content with padding
 */
export const ContentContainer = ({ children, style, ...props }) => {
  return (
    <View style={[styles.contentContainer, style]} {...props}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    padding: 16,
    width: '100%',
  },
  contentContainer: {
    padding: 16,
    width: '100%',
  },
}); 