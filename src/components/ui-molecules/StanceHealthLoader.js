import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, Image, StyleSheet } from 'react-native';
import { BodyText, H2Text } from '../ui-atoms/Typography';

const StanceHealthLoader = ({ message, data, showTitle = false }) => {
  const spinValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const spin = Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    spin.start();
    return () => spin.stop();
  }, [spinValue]);

  const rotate = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const loadingText = message || `Loading ${data || ''}...`.trim();

  return (
    <View style={styles.container}>
      <View style={styles.spinnerWrapper}>
        <Animated.View style={[styles.spinnerRing, { transform: [{ rotate }] }]} />
        <View style={styles.logoContainer}>
          <Image
            source={require('../../../assets/icon-new1024.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
      </View>
      {showTitle && <H2Text style={styles.title}>stance.health</H2Text>}
      <BodyText style={styles.loadingText}>{loadingText}</BodyText>
    </View>
  );
};

const SPINNER_SIZE = 96;
const LOGO_SIZE = SPINNER_SIZE - 16;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  spinnerWrapper: {
    width: SPINNER_SIZE,
    height: SPINNER_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerRing: {
    position: 'absolute',
    width: SPINNER_SIZE,
    height: SPINNER_SIZE,
    borderRadius: SPINNER_SIZE / 2,
    borderWidth: 4,
    borderColor: '#132644',
    borderTopColor: 'transparent',
  },
  logoContainer: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    borderRadius: LOGO_SIZE / 2,
    backgroundColor: '#203A37',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: {
    width: 40,
    height: 40,
  },
  title: {
    marginTop: 16,
    fontSize: 22,
    color: '#132644',
    fontWeight: '600',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
    color: '#777693',
    marginBottom: 0,
  },
});

export default StanceHealthLoader;
