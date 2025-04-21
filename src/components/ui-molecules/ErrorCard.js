import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Card } from '../ui-atoms/Card';
import { H3Text, BodyText } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { twStyles } from '../../theme/utils';

/**
 * ErrorCard - A reusable card component for displaying error messages
 * @param {string} title - The main error title
 * @param {string} subtitle - The error description/subtitle
 * @param {Object} icon - Icon configuration {name, size, color}
 * @param {Object} style - Additional styles to apply to the card
 */
export const ErrorCard = ({ 
  title = 'Error', 
  subtitle = 'Something went wrong', 
  icon = {
    name: 'alert-circle-outline',
    size: 48,
    color: '#FF6B6B'
  },
  style 
}) => {
  return (
    <Card style={[styles.container, style]}>
      <View style={[twStyles["mb-16"], styles.iconContainer]}>
        <Ionicons 
          name={icon.name} 
          size={icon.size} 
          color={icon.color} 
        />
      </View>
      <H3Text style={[twStyles.center, twStyles["mb-8"]]}>{title}</H3Text>
      <BodyText style={[twStyles.center, styles.subtitle]}>
        {subtitle}
      </BodyText>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  iconContainer: {
    alignItems: 'center',
  },
  subtitle: {
    color: '#6B6B6B',
    fontSize: 14,
  },
}); 