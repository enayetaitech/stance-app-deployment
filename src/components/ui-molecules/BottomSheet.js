import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Animated,
  PanResponder,
  Dimensions,
  Pressable,
} from 'react-native';
import { H3Text } from '../ui-atoms/Typography';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const BOTTOM_SHEET_MAX_HEIGHT = Math.floor(SCREEN_HEIGHT * 0.8);
const BOTTOM_SHEET_MIN_HEIGHT = 100;
const DRAG_THRESHOLD = 50;

const BottomSheet = ({ isVisible, onClose, title, children, isFullExpanded = false }) => {
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        const newY = Math.max(0, gestureState.dy);
        translateY.setValue(newY);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > DRAG_THRESHOLD) {
          closeSheet();
        } else {
          openSheet();
        }
      },
    })
  ).current;

  const openSheet = () => {
    Animated.parallel([
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        bounciness: 0,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const closeSheet = () => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => onClose());
  };

  useEffect(() => {
    if (isVisible) {
      openSheet();
    }
  }, [isVisible, isFullExpanded]);

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="none"
      onRequestClose={closeSheet}
      statusBarTranslucent
    >
      <View style={styles.modalContainer}>
        <Animated.View 
          style={[
            styles.overlay,
            {
              opacity: opacity,
            }
          ]}
        >
          <Pressable
            style={styles.backgroundDismiss}
            onPress={closeSheet}
          />
        </Animated.View>
        <Animated.View
          style={[
            styles.bottomSheetContainer,
            {
              transform: [{ translateY }],
              maxHeight: BOTTOM_SHEET_MAX_HEIGHT,
            },
          ]}
        >
          <LinearGradient
            colors={[colors.backgroundGradient.start, colors.backgroundGradient.end]}
            style={[
              styles.gradient,
              isFullExpanded && { height: BOTTOM_SHEET_MAX_HEIGHT }
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            <View {...panResponder.panHandlers}>
              {title && (
                <>
                  <View style={styles.header}>
                    <View style={styles.handle} />
                  </View>
                  <View style={styles.titleContainer}>
                    {title && <H3Text style={styles.title}>{title}</H3Text>}
                  </View>
                </>
              )}
            </View>
            {children}
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  backgroundDismiss: {
    ...StyleSheet.absoluteFillObject,
  },
  bottomSheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  gradient: {
    width: '100%',
    paddingBottom: 16,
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