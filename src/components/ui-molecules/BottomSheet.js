import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { H3Text } from '../ui-atoms/Typography';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts } from '../../theme/fonts';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const BOTTOM_SHEET_MAX_HEIGHT = SCREEN_HEIGHT * 0.8;
const BOTTOM_SHEET_MIN_HEIGHT = 100;
const MAX_UPWARD_TRANSLATE_Y = -BOTTOM_SHEET_MAX_HEIGHT + BOTTOM_SHEET_MIN_HEIGHT;
const MAX_DOWNWARD_TRANSLATE_Y = 0;
const DRAG_THRESHOLD = 50;

const BottomSheet = ({ isVisible, onClose, title, children }) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const lastGestureState = useRef({ dy: 0 });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        animatedValue.setOffset(lastGestureState.current.dy);
      },
      onPanResponderMove: (_, gestureState) => {
        const newValue = gestureState.dy;
        animatedValue.setValue(newValue);
      },
      onPanResponderRelease: (_, gestureState) => {
        animatedValue.flattenOffset();
        lastGestureState.current.dy = gestureState.dy;

        if (gestureState.dy > DRAG_THRESHOLD) {
          onClose();
        } else {
          Animated.spring(animatedValue, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          lastGestureState.current.dy = 0;
        }
      },
    })
  ).current;

  useEffect(() => {
    if (isVisible) {
      Animated.spring(animatedValue, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
      lastGestureState.current.dy = 0;
    }
  }, [isVisible]);

  const translateY = animatedValue.interpolate({
    inputRange: [MAX_UPWARD_TRANSLATE_Y, MAX_DOWNWARD_TRANSLATE_Y],
    outputRange: [MAX_UPWARD_TRANSLATE_Y, MAX_DOWNWARD_TRANSLATE_Y],
    extrapolate: 'clamp',
  });

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={styles.backgroundDismiss}
          onPress={onClose}
          activeOpacity={1}
        />
        <Animated.View
          style={[
            styles.bottomSheetContainer,
            {
              transform: [{ translateY }],
            },
          ]}
        >
          <LinearGradient
            colors={['#ECEDDC', '#DEF1F7']}
            style={styles.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            <View {...panResponder.panHandlers}>
              <View style={styles.header}>
                <View style={styles.handle} />
              </View>
              <View style={styles.titleContainer}>
                {title && <H3Text style={styles.title}>{title}</H3Text>}
              </View>
            </View>
            {children}
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'flex-end',
  },
  backgroundDismiss: {
    flex: 1,
  },
  bottomSheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: BOTTOM_SHEET_MAX_HEIGHT,
    minHeight: BOTTOM_SHEET_MIN_HEIGHT,
    overflow: 'hidden',
  },
  gradient: {
    width: '100%',
    paddingBottom: 16,
    minHeight: BOTTOM_SHEET_MIN_HEIGHT,
  },
  header: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
  },
  titleContainer: {
    paddingHorizontal: 24,
    marginTop: 8,
  },
  title: {
    fontSize: 16,
    color: '#1F2937',
    fontFamily: fonts.dmSans,
    fontWeight: '600',
  },
});

export default BottomSheet; 