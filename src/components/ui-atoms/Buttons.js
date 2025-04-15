import React from 'react';
import { TouchableOpacity, StyleSheet, View } from 'react-native';
import { BodyText } from './Typography';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
/**
 * PrimaryButton - Main call-to-action button
 */
export const PrimaryButton = ({ title, icon, onPress, style, disabled, fullWidth = true, ...props }) => {
  return (
    <TouchableOpacity
      style={[
        styles.primaryButtonContainer, 
        !fullWidth && styles.notFullWidth,
        disabled && styles.disabledButton, 
        style
      ]}
      onPress={onPress}
      disabled={disabled}
      {...props}
    >
      <View style={styles.borderContainer}>
        <LinearGradient
          colors={[colors.primaryButtonGradient.start, colors.primaryButtonGradient.end]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.primaryButton}
        >
          {icon && <Ionicons name={icon} size={24} color={colors.text.primary} />}
          {title && <BodyText style={styles.primaryButtonText}>{title}</BodyText>}
        </LinearGradient>
      </View>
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
  primaryButtonContainer: {
    borderRadius: 10,
    overflow: 'hidden',
    width: '100%',
  },
  notFullWidth: {
    width: 'auto',
  },
  borderContainer: {
    borderRadius: 10,
    padding: 1,
    backgroundColor: colors.borderGradient.start,
  },
  primaryButton: {
    display: 'flex',
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
  },
  primaryButtonText: {
    color: colors.text.primary,
    fontSize: 16,
    fontFamily: fonts.dmSans,
    fontWeight: '600',
    lineHeight: 24,
    textAlign: 'center',
    margin: 8,
    marginLeft: 16,
    marginRight: 16,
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
    fontSize: 16,
    marginBottom: 0,
    fontFamily: fonts.dmSans,
    fontWeight: '500',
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
    fontFamily: fonts.dmSans,
    fontWeight: '500',
  },
  disabledButton: {
    backgroundColor: colors.button.disabled,
    borderColor: colors.button.disabled,
  },
  disabledText: {
    color: colors.button.disabledText,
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