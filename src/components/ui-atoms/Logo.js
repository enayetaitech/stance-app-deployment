import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { JumboText } from './Typography';
import { twStyles } from '../../theme/utils';

/**
 * Logo - Stance Health logo component
 */
export const Logo = ({ size = 'medium', style, ...props }) => {
  const logoSize = size === 'small' ? 32 : size === 'large' ? 64 : 48;
  
  return (
    <View style={[twStyles.center, { width: logoSize, height: logoSize }, style]} {...props}>
      <Image 
        source={require('../../../assets/images/stance-logo-square.png')}
        style={{ width: logoSize, height: logoSize }}
        resizeMode="contain"
      />
    </View>
  );
};

/**
 * LogoWithText - Stance Health logo with text component
 */
export const LogoWithText = ({ style, ...props }) => {
  return (
    <View style={[twStyles.row, style || {}]} {...props}>
      <Logo size="medium" />
      <JumboText style={[twStyles["ml-12"]]}>Stance Health</JumboText>
    </View>
  );
};
