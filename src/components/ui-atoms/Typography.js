import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';

/**
 * JumboText - Large heading text component
 */
export const JumboText = ({ children, style, ...props }) => {
  let safeChildren = '';

  if (typeof children === 'string') {
    safeChildren = children;
  } else if (Array.isArray(children)) {
    // Avoid commas when React flattens multiple string children
    safeChildren = children
      .map((child) => (child === null || child === undefined ? '' : String(child)))
      .join('');
  } else {
    safeChildren = String(children || '');
  }
  return (
    <Text style={[styles.jumbo, style]} {...props}>
      {safeChildren}
    </Text>
  );
};

/**
 * H1Text - Large heading text component
 */
export const H1Text = ({ children, style, ...props }) => {
  let safeChildren = '';

  if (typeof children === 'string') {
    safeChildren = children;
  } else if (Array.isArray(children)) {
    safeChildren = children
      .map((child) => (child === null || child === undefined ? '' : String(child)))
      .join('');
  } else {
    safeChildren = String(children || '');
  }
  return (
    <Text style={[styles.h1, style]} {...props}>
      {safeChildren}
    </Text>
  );
};

/**
 * H2Text - Medium heading text component
 */
export const H2Text = ({ children, style, ...props }) => {
  let safeChildren = '';

  if (typeof children === 'string') {
    safeChildren = children;
  } else if (Array.isArray(children)) {
    safeChildren = children
      .map((child) => (child === null || child === undefined ? '' : String(child)))
      .join('');
  } else {
    safeChildren = String(children || '');
  }
  return (
    <Text style={[styles.h2, style]} {...props}>
      {safeChildren}
    </Text>
  );
};

/**
 * H3Text - Small heading text component
 *
 * IMPORTANT:
 * - Do NOT stringify React children here.
 * - `highlightText` returns an array of strings and <SmallText> nodes, which must be
 *   rendered as-is so we don't end up with "[object Object]" in the UI.
 */
export const H3Text = ({ children, style, ...props }) => {
  // Completely bulletproof version
  let textContent = 'Error';
  
  try {
    if (typeof children === 'string') {
      textContent = children;
    } else if (typeof children === 'number') {
      textContent = String(children);
    } else if (children === null || children === undefined) {
      textContent = '';
    } else {
      textContent = String(children);
    }
  } catch (e) {
    textContent = 'Error';
  }
  
 
  
  // Render with minimal safe props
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
  // Completely bulletproof version
  let textContent = 'Error';

  try {
    if (typeof children === 'string') {
      textContent = children;
    } else if (typeof children === 'number') {
      textContent = String(children);
    } else if (children === null || children === undefined) {
      textContent = '';
    } else if (Array.isArray(children)) {
      // Avoid commas when React flattens multiple string/number children
      textContent = children
        .map((child) => {
          if (child === null || child === undefined) return '';
          if (typeof child === 'string') return child;
          if (typeof child === 'number') return String(child);
          return '';
        })
        .join('');
    } else {
      textContent = String(children);
    }
  } catch (e) {
    textContent = 'Error';
  }

  // Render with minimal safe props
  return <Text style={[styles.body, style]} {...props}>{textContent}</Text>;
};

/**
 * SmallText - Small text component for captions, hints, etc.
 */
export const SmallText = ({ children, style, ...props }) => {
  // Completely bulletproof version
  let textContent = 'Error';

  try {
    if (typeof children === 'string') {
      textContent = children;
    } else if (typeof children === 'number') {
      textContent = String(children);
    } else if (children === null || children === undefined) {
      textContent = '';
    } else if (Array.isArray(children)) {
      textContent = children
        .map((child) => {
          if (typeof child === 'string') return child;
          if (typeof child === 'number') return String(child);
          return '';
        })
        .join('');
    } else {
      textContent = String(children);
    }
  } catch (e) {
    textContent = 'Error';
  }

  // Render with minimal safe props
  return <Text style={[styles.small, style]} {...props}>{textContent}</Text>;
};

/**
 * LinkText - Text component styled as a link
 */
export const LinkText = ({ children, style, ...props }) => {
  const safeChildren = typeof children === 'string' ? children : String(children || '');
  return (
    <Text style={[styles.link, style]} {...props}>
      {safeChildren}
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
