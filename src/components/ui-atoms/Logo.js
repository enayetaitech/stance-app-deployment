import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

/**
 * Logo - Stance Health logo component
 */
export const Logo = ({ size = 'medium', style, ...props }) => {
  const logoSize = size === 'small' ? 32 : size === 'large' ? 64 : 48;
  
  return (
    <View style={[styles.container, { width: logoSize, height: logoSize }, style]} {...props}>
      <View style={styles.logoBackground}>
        <View style={styles.plusHorizontal} />
        <View style={styles.plusVertical} />
      </View>
    </View>
  );
};

/**
 * LogoWithText - Stance Health logo with text component
 */
export const LogoWithText = ({ style, ...props }) => {
  return (
    <View style={[styles.logoWithTextContainer, style]} {...props}>
      <Logo size="small" />
      <Text style={styles.logoWithTextContent}>Stance Health</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  logoBackground: {
    width: '100%',
    height: '100%',
    backgroundColor: '#ECEDDC',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  plusHorizontal: {
    width: '60%',
    height: '10%',
    backgroundColor: '#132644',
    borderRadius: 2,
    position: 'absolute',
  },
  plusVertical: {
    width: '10%',
    height: '60%',
    backgroundColor: '#132644',
    borderRadius: 2,
    position: 'absolute',
  },
  logoWithTextContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoWithTextContent: {
    color: '#132644',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
}); 