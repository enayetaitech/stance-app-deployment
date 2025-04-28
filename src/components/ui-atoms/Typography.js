import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';

/**
 * JumboText - Large heading text component
 */
export const JumboText = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.jumbo, style]} {...props}>
      {children}
    </Text>
  );
};

/**
 * H1Text - Large heading text component
 */
export const H1Text = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.h1, style]} {...props}>
      {children}
    </Text>
  );
};

/**
 * H2Text - Medium heading text component
 */
export const H2Text = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.h2, style]} {...props}>
      {children}
    </Text>
  );
};

/**
 * H3Text - Small heading text component
 */
export const H3Text = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.h3, style]} {...props}>
      {children}
    </Text>
  );
};

/**
 * BodyText - Regular text component for body content
 */
export const BodyText = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.body, style]} {...props}>
      {children}
    </Text>
  );
};

/**
 * SmallText - Small text component for captions, hints, etc.
 */
export const SmallText = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.small, style]} {...props}>
      {children}
    </Text>
  );
};

/**
 * LinkText - Text component styled as a link
 */
export const LinkText = ({ children, style, ...props }) => {
  return (
    <Text style={[styles.link, style]} {...props}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  jumbo: {
    fontFamily: fonts.unbounded.bold,
    fontSize: 24,
    lineHeight: 32,
    color: colors.primary,
  },
  h1: {
    fontFamily: fonts.unbounded.bold,
    fontSize: 22,
    lineHeight: 28,
    color: colors.primary,
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: fonts.unbounded.semi,
    fontSize: 16,
    lineHeight: 24,
    color: colors.primary,
  },
  h3: {
    fontFamily: fonts.dmSans.semi,
    fontSize: 16,
    lineHeight: 24,
    color: colors.primary,
  },
  body: {
    fontFamily: fonts.dmSans.medium,
    fontSize: 14,
    lineHeight: 18,
    color: colors.primary,
  },
  small: {
    fontFamily: fonts.dmSans.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.secondary,
  },
  link: {
    fontFamily: fonts.dmSans.medium,
    fontSize: 16,
    color: colors.primary,
    textDecorationLine: 'underline',
  },
}); 