import React from 'react';
import { Text, StyleSheet } from 'react-native';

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
  h1: {
    fontFamily: 'Poppins-Bold',
    fontSize: 24,
    color: '#132644',
    marginBottom: 8,
  },
  h2: {
    fontFamily: 'Poppins-Bold',
    fontSize: 20,
    color: '#132644',
    marginBottom: 6,
  },
  body: {
    fontFamily: 'Poppins-Regular',
    fontSize: 16,
    color: '#4A4A4A',
    marginBottom: 4,
  },
  small: {
    fontFamily: 'Poppins-Regular',
    fontSize: 14,
    color: '#6B6B6B',
  },
  link: {
    fontFamily: 'Poppins-Medium',
    fontSize: 16,
    color: '#132644',
    textDecorationLine: 'underline',
  },
}); 