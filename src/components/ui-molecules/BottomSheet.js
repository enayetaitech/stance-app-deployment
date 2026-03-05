import React, { useEffect, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  Animated,
  PanResponder,
  Dimensions,
  Pressable,
  Keyboard,
  Platform,
} from 'react-native';
import { H3Text } from '../ui-atoms/Typography';
import { LinearGradient } from 'expo-linear-gradient';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';

const SCREEN_HEIGHT = Dimensions.get('window').height;
const BOTTOM_SHEET_MAX_HEIGHT = Math.floor(SCREEN_HEIGHT * 0.8);
const BOTTOM_SHEET_MIN_HEIGHT = 100;
const DRAG_THRESHOLD = 50;

const BottomSheet = ({
  isVisible,
  onClose,
  title,
  children,
  isFullExpanded = false,
  keyboardAware = false,
}) => {
  // Ensure title is always a string and handle objects safely
  const safeTitle = React.useMemo(() => {
    if (!title) return null;
    if (typeof title === 'string') return title;
    if (typeof title === 'number') return String(title);
    if (typeof title === 'object') {
      console.warn('BottomSheet received object as title:', title);
      return 'Select Option';
    }
    return String(title);
  }, [title]);
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [keyboardHeight, setKeyboardHeight] = React.useState(0);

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
    }),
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

  useEffect(() => {
    if (!keyboardAware) return;

    const keyboardShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates.height || 0),
    );
    const keyboardHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0),
    );

    return () => {
      keyboardShow.remove();
      keyboardHide.remove();
    };
  }, [keyboardAware]);

  const sheetMaxHeight = useMemo(() => {
    if (!keyboardAware || keyboardHeight <= 0) return BOTTOM_SHEET_MAX_HEIGHT;
    return Math.max(BOTTOM_SHEET_MIN_HEIGHT, BOTTOM_SHEET_MAX_HEIGHT - keyboardHeight);
  }, [keyboardAware, keyboardHeight]);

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
            },
          ]}
        >
          <Pressable style={styles.backgroundDismiss} onPress={closeSheet} />
        </Animated.View>
        <Animated.View
          style={[
            styles.bottomSheetContainer,
            {
              transform: [{ translateY }],
              maxHeight: sheetMaxHeight,
            },
          ]}
        >
          <LinearGradient
            colors={[colors.backgroundGradient.start, colors.backgroundGradient.end]}
            style={[styles.gradient, isFullExpanded && { height: sheetMaxHeight }]}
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
                    {safeTitle && <H3Text style={styles.title}>{safeTitle}</H3Text>}
                  </View>
                </>
              )}
            </View>
            <View
              style={[
                styles.contentContainer,
                isFullExpanded ? styles.contentContainerExpanded : styles.contentContainerDefault,
              ]}
            >
              {children}
            </View>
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
  contentContainer: {
    paddingBottom: 20,
  },
  contentContainerDefault: {
    height: 400,
  },
  contentContainerExpanded: {
    flex: 1,
    minHeight: 320,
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
    fontFamily: fonts.dmSans.regular,
    fontWeight: '600',
  },
});

export default BottomSheet;
