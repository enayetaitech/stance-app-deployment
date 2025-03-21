import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { BodyText } from './Typography';

/**
 * PrimaryButton - Main call-to-action button
 */
export const PrimaryButton = ({ title, onPress, style, disabled, ...props }) => {
  return (
    <TouchableOpacity
      style={[styles.primaryButton, disabled && styles.disabledButton, style]}
      onPress={onPress}
      disabled={disabled}
      {...props}
    >
      <BodyText style={styles.primaryButtonText}>{title}</BodyText>
    </TouchableOpacity>
  );
};

/**
 * SecondaryButton - Alternative action button
 */
export const SecondaryButton = ({ title, onPress, style, disabled, ...props }) => {
  return (
    <TouchableOpacity
      style={[styles.secondaryButton, disabled && styles.disabledButton, style]}
      onPress={onPress}
      disabled={disabled}
      {...props}
    >
      <BodyText style={styles.secondaryButtonText}>{title}</BodyText>
    </TouchableOpacity>
  );
};

/**
 * TextButton - Button that appears as text with no background
 */
export const TextButton = ({ title, onPress, style, textStyle, disabled, ...props }) => {
  return (
    <TouchableOpacity
      style={[styles.textButton, style]}
      onPress={onPress}
      disabled={disabled}
      {...props}
    >
      <BodyText style={[styles.textButtonText, disabled && styles.disabledText, textStyle]}>
        {title}
      </BodyText>
    </TouchableOpacity>
  );
};

/**
 * BackButton - Button for navigation back
 */
export const BackButton = ({ onPress, style, ...props }) => {
  return (
    <TouchableOpacity
      style={[styles.backButton, style]}
      onPress={onPress}
      {...props}
    >
      <View style={styles.backArrow} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  primaryButton: {
    backgroundColor: '#132644',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  primaryButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 0,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#132644',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  secondaryButtonText: {
    color: '#132644',
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 0,
  },
  textButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textButtonText: {
    color: '#132644',
    fontSize: 16,
    marginBottom: 0,
  },
  disabledButton: {
    backgroundColor: '#E0E0E0',
    borderColor: '#E0E0E0',
  },
  disabledText: {
    color: '#9E9E9E',
  },
  backButton: {
    padding: 8,
  },
  backArrow: {
    width: 20,
    height: 20,
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderColor: '#132644',
    transform: [{ rotate: '-45deg' }],
  },
}); 