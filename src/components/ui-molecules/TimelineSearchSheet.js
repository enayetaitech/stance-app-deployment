import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Platform,
  ScrollView,
  Keyboard,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { DashedDivider } from '../ui-atoms/Divider';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import BottomSheet from './BottomSheet';

const TimelineSearchSheet = ({
  isVisible,
  onClose,
  searchHistory = [],
  exerciseNames = [],
  onExerciseSelect,
  onTextSearch,
}) => {
  const [localSearchValue, setLocalSearchValue] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => setKeyboardHeight(e.endCoordinates.height),
    );
    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => setKeyboardHeight(0),
    );
    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  // Reset local value when sheet opens
  useEffect(() => {
    if (isVisible) {
      setLocalSearchValue('');
    }
  }, [isVisible]);

  // Client-side exercise name suggestions
  const exerciseSuggestions = useMemo(() => {
    if (!localSearchValue || localSearchValue.length < 1 || !exerciseNames.length) return [];
    const lower = localSearchValue.toLowerCase();
    return exerciseNames.filter((name) => name.toLowerCase().includes(lower)).slice(0, 6);
  }, [localSearchValue, exerciseNames]);

  const handleExerciseTap = (exerciseName) => {
    onExerciseSelect?.(exerciseName);
    onClose();
  };

  const handleShowResults = () => {
    if (localSearchValue.trim()) {
      onTextSearch?.(localSearchValue.trim());
    }
    onClose();
  };

  const handleHistoryItemPress = (item) => {
    // Check if it matches an exercise name
    const isExercise = exerciseNames.some(
      (name) => name.toLowerCase() === item.toLowerCase(),
    );
    if (isExercise) {
      onExerciseSelect?.(item);
    } else {
      onTextSearch?.(item);
    }
    onClose();
  };

  const handleClose = () => {
    setLocalSearchValue('');
    onClose();
  };

  const hasInput = localSearchValue.trim().length > 0;

  return (
    <BottomSheet isVisible={isVisible} onClose={handleClose} isFullExpanded={true}>
      <View style={{ flex: 1 }}>
        {/* Header with search input */}
        <View style={sheetStyles.header}>
          <TouchableOpacity onPress={handleClose} style={sheetStyles.backButton}>
            <Ionicons name="chevron-back" size={22} color={colors.primary} />
          </TouchableOpacity>
          <View style={sheetStyles.searchInputContainer}>
            <Ionicons name="search" size={18} color={colors.tertiary} style={{ marginRight: 8 }} />
            <TextInput
              value={localSearchValue}
              onChangeText={setLocalSearchValue}
              placeholder="Search exercises, consultants..."
              placeholderTextColor={colors.tertiary}
              style={sheetStyles.searchInput}
              autoCorrect={false}
              autoComplete="off"
              autoFocus={true}
              returnKeyType="search"
              onSubmitEditing={handleShowResults}
            />
            {hasInput && (
              <TouchableOpacity onPress={() => setLocalSearchValue('')}>
                <Ionicons name="close-circle" size={18} color={colors.tertiary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Content */}
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Exercise Suggestions */}
          {exerciseSuggestions.length > 0 && (
            <View style={{ marginBottom: 8 }}>
              <SmallText style={sheetStyles.sectionLabel}>Exercises</SmallText>
              {exerciseSuggestions.map((name, idx) => (
                <TouchableOpacity
                  key={`exercise-${idx}`}
                  onPress={() => handleExerciseTap(name)}
                  style={sheetStyles.suggestionItem}
                >
                  <View style={sheetStyles.suggestionIcon}>
                    <FontAwesome6 name="dumbbell" size={12} color={colors.primary} />
                  </View>
                  <BodyText style={sheetStyles.suggestionText}>{name}</BodyText>
                  <Ionicons name="arrow-forward" size={14} color={colors.tertiary} />
                </TouchableOpacity>
              ))}
              <DashedDivider style={{ marginTop: 12, marginBottom: 4 }} />
            </View>
          )}

          {/* Show all exercises when no input */}
          {!hasInput && exerciseNames.length > 0 && (
            <View style={{ marginBottom: 8 }}>
              <SmallText style={sheetStyles.sectionLabel}>All Exercises</SmallText>
              {exerciseNames.slice(0, 8).map((name, idx) => (
                <TouchableOpacity
                  key={`all-exercise-${idx}`}
                  onPress={() => handleExerciseTap(name)}
                  style={sheetStyles.suggestionItem}
                >
                  <View style={sheetStyles.suggestionIcon}>
                    <FontAwesome6 name="dumbbell" size={12} color={colors.primary} />
                  </View>
                  <BodyText style={sheetStyles.suggestionText}>{name}</BodyText>
                  <Ionicons name="arrow-forward" size={14} color={colors.tertiary} />
                </TouchableOpacity>
              ))}
              <DashedDivider style={{ marginTop: 12, marginBottom: 4 }} />
            </View>
          )}

          {/* Search History */}
          {searchHistory.length > 0 && (
            <View>
              <SmallText style={sheetStyles.sectionLabel}>Recent Searches</SmallText>
              {searchHistory.map((item, idx) => (
                <TouchableOpacity
                  key={`history-${idx}`}
                  onPress={() => handleHistoryItemPress(item)}
                  style={sheetStyles.historyItem}
                >
                  <View style={sheetStyles.historyIcon}>
                    <Ionicons name="time-outline" size={16} color={colors.tertiary} />
                  </View>
                  <BodyText style={sheetStyles.historyText}>{item}</BodyText>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Empty state */}
          {!hasInput && exerciseNames.length === 0 && searchHistory.length === 0 && (
            <View style={{ alignItems: 'center', paddingVertical: 40 }}>
              <Ionicons name="search-outline" size={40} color={colors.disabled} />
              <SmallText style={{ color: colors.disabledText, marginTop: 12, fontSize: 13 }}>
                Search by exercise name or consultant
              </SmallText>
            </View>
          )}
        </ScrollView>

        {/* Bottom button */}
        <View
          style={[
            sheetStyles.bottomBar,
            { bottom: Math.max(keyboardHeight - 16, 0) },
          ]}
        >
          <PrimaryButton
            title={hasInput ? `Search "${localSearchValue}"` : 'Show Results'}
            onPress={handleShowResults}
            disabled={!hasInput}
          />
        </View>
      </View>
    </BottomSheet>
  );
};

const sheetStyles = {
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(231, 234, 235, 0.5)',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: colors.primaryButtonGradient.start,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: fonts.dmSans.regular,
    color: colors.primary,
    padding: 0,
    margin: 0,
  },
  sectionLabel: {
    color: colors.tertiary,
    fontSize: 12,
    marginBottom: 8,
    marginTop: 16,
    fontFamily: fonts.dmSans.semi,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
  suggestionIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(217, 252, 115, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  suggestionText: {
    flex: 1,
    color: colors.primary,
    fontSize: 14,
    marginBottom: 0,
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 4,
  },
  historyIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  historyText: {
    flex: 1,
    color: colors.primary,
    fontSize: 14,
    marginBottom: 0,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: 'rgba(231, 234, 235, 0.5)',
    zIndex: 999,
  },
};

export default TimelineSearchSheet;
