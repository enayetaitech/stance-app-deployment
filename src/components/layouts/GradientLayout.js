import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

/**
 * GradientLayout - A global layout component with a vertical gradient
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render inside the layout
 */
const GradientLayout = ({ children }) => {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#ECEDDC', '#DEF1F7']} // Updated gradient colors
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }} // Vertical gradient (top to bottom)
      >
        <SafeAreaView style={styles.safeArea}>
          {children}
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 24,
  },
  gradient: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  safeArea: {
    flex: 1,
  },
});

export default GradientLayout; 