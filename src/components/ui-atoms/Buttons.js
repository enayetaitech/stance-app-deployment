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
export const PrimaryButton = ({
  title,
  icon,
  onPress,
  style,
  disabled,
  fullWidth = true,
  ...props
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.primaryButtonContainer,
        !fullWidth && styles.notFullWidth,
        disabled && styles.disabledButton,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={disabled ? 1 : 0.7}
      {...props}
    >
      <View style={[styles.borderContainer, disabled && styles.disabledBorder]}>
        <LinearGradient
          colors={
            disabled
              ? [colors.disabled, colors.disabled]
              : [colors.primaryButtonGradient.start, colors.primaryButtonGradient.end]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.primaryButton}
        >
          {icon && (
            <Ionicons
              name={icon}
              size={24}
              color={disabled ? colors.disabledText : colors.primary}
            />
          )}
          {title && (
            <BodyText style={[styles.primaryButtonText, disabled && styles.disabledText]}>
              {title}
            </BodyText>
          )}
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
      activeOpacity={disabled ? 1 : 0.7}
      {...props}
    >
      <BodyText style={[styles.secondaryButtonText, disabled && styles.disabledText]}>
        {title}
      </BodyText>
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
      activeOpacity={disabled ? 1 : 0.7}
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
export const BackButton = ({ onPress, style, disabled, ...props }) => {
  return (
    <TouchableOpacity
      style={[styles.backButton, style]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={disabled ? 1 : 0.7}
      {...props}
    >
      <View style={[styles.backArrow, disabled && styles.disabledBorder]} />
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
    flexDirection: 'row',
    paddingVertical: 8,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  primaryButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontFamily: fonts.dmSans.semi,
    lineHeight: 16,
    textAlign: 'center',
    margin: 8,
    marginLeft: 16,
    marginRight: 16,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  secondaryButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontFamily: fonts.dmSans.semi,
    lineHeight: 16,
    textAlign: 'center',
    margin: 8,
    marginLeft: 16,
    marginRight: 16,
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
    fontFamily: fonts.dmSans.medium,
    fontWeight: '500',
  },
  disabledButton: {
    opacity: 0.7,
  },
  disabledBorder: {
    borderColor: colors.disabled,
  },
  disabledText: {
    color: colors.disabledText,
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
