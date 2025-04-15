import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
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
    <View>
      <LinearGradient
        colors={[colors.backgroundGradient.start, colors.backgroundGradient.end]} // Updated gradient colors
        style={[twStyles["w-full"], twStyles["h-full"]]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }} // Vertical gradient (top to bottom)
      >
        <SafeAreaView style={[twStyles["flex-1"]]}>
          {children}
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

export default GradientLayout; 