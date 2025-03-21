import React from 'react';
import { View, StyleSheet } from 'react-native';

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
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    width: '100%',
  },
  contentContainer: {
    padding: 24,
    width: '100%',
  },
}); 