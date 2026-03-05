import React from 'react';
import { View, SafeAreaView, StatusBar, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
/**
 * GradientLayout - A global layout component with a vertical gradient
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render inside the layout
 */
const GradientLayout = ({ children }) => {
  return (
    <View style={{ flex: 1 }}>
      <LinearGradient
        colors={[colors.backgroundGradient.start, colors.backgroundGradient.end]} // Updated gradient colors
        style={{ flex: 1 }}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }} // Vertical gradient (top to bottom)
      >
        <SafeAreaView
          style={{
            flex: 1,
            paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0,
          }}
        >
          {children}
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

export default GradientLayout;
