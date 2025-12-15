import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { TextInputField } from '../ui-atoms/Inputs';
import { DashedDivider } from '../ui-atoms/Divider';
import { BodyText } from '../ui-atoms/Typography';
import BottomSheet from './BottomSheet';
import { getAllAppointments } from '../../utils/network';
import AsyncStorage from '@react-native-async-storage/async-storage';
import debounce from 'lodash/debounce';
import { TimelineItem } from './TimelineComponents';

const TimelineSearchSheet = ({
  isVisible,
  onClose,
  searchValue,
  setSearchValue,
  searchHistory,
  onSearchResults,
}) => {
  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchResults, setSearchResults] = useState([]);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    loadUserData();
    const keyboardWillShow = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
      (e) => {
        setKeyboardHeight(e.endCoordinates.height);
      },
    );

    const keyboardWillHide = Keyboard.addListener(
      Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
      () => {
        setKeyboardHeight(0);
      },
    );

    return () => {
      keyboardWillShow.remove();
      keyboardWillHide.remove();
    };
  }, []);

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        setUserData(data);
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const handleSearch = useCallback(
    debounce(async (searchText) => {
      if (!userData?.user?._id) return;

      try {
        setIsLoading(true);
        const response = await getAllAppointments(userData.user._id, searchText);
        console.log(`____________ SEARCHED FOR ${searchText} _______________`);
        if (response?.events) {
          setSearchResults(response.events);
          onSearchResults(response.events);
        }
      } catch (error) {
        console.log('Error searching appointments:', error);
      } finally {
        setIsLoading(false);
      }
    }, 500),
    [userData],
  );

  const handleSearchChange = (text) => {
    setSearchValue(text);
    handleSearch(text);
  };

  const handleAppointmentPress = (event) => {
    // Handle appointment press if needed
    console.log('Appointment pressed:', event);
  };

  return (
    <BottomSheet isVisible={isVisible} onClose={onClose} isFullExpanded={true}>
      <View style={{ flex: 1 }}>
        <View style={{ flex: 1 }}>
          <View style={{ padding: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 40 }}>
              <View style={{ marginRight: 12 }}>
                <PrimaryButton icon="chevron-back" fullWidth={false} onPress={onClose} />
              </View>
              <View style={{ flex: 1 }}>
                <TextInputField
                  value={searchValue}
                  onChangeText={handleSearchChange}
                  placeholder="Type to search here..."
                  style={{ marginBottom: 0 }}
                  autoCorrect={false}
                  autoComplete="off"
                />
              </View>
            </View>

            <ScrollView
              contentContainerStyle={{ paddingBottom: 100 }}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              {isLoading ? (
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingVertical: 20,
                  }}
                >
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              ) : searchValue && searchResults.length > 0 ? (
                <View>
                  <BodyText style={{ color: colors.primary, marginBottom: 16, fontSize: 14 }}>
                    Found {searchResults.length} results for '{searchValue}'
                  </BodyText>
                  {searchResults.map((event) => (
                    <View key={event._id}>
                      <TimelineItem
                        event={event}
                        onPress={handleAppointmentPress}
                        searchTerm={searchValue}
                      />
                    </View>
                  ))}
                </View>
              ) : (
                <>
                  {searchResults.length === 0 && searchValue.length > 0 && (
                    <View style={{ marginBottom: 16 }}>
                      <BodyText style={{ color: colors.primary, fontSize: 14 }}>
                        No results found for '{searchValue}'
                      </BodyText>
                    </View>
                  )}
                  <BodyText style={{ color: colors.tertiary, marginBottom: 16, fontSize: 14 }}>
                    Search History
                  </BodyText>
                  {searchHistory.map((item, idx) => (
                    <View key={item}>
                      <View
                        style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}
                      >
                        <Ionicons
                          name="time-outline"
                          size={18}
                          color={colors.primary}
                          style={{ marginRight: 8 }}
                        />
                        <BodyText>{item}</BodyText>
                      </View>
                      <DashedDivider style={{ marginLeft: 26, marginVertical: 0 }} />
                    </View>
                  ))}
                </>
              )}
            </ScrollView>
          </View>
        </View>

        <View
          style={{
            position: 'absolute',
            bottom: keyboardHeight - 16,
            left: 0,
            right: 0,
            paddingHorizontal: 20,
            paddingVertical: 10,
            backgroundColor: 'white',
            zIndex: 999,
          }}
        >
          <PrimaryButton
            title="Show Results"
            onPress={() => onClose()}
            disabled={!searchValue || isLoading}
          />
        </View>
      </View>
    </BottomSheet>
  );
};

export default TimelineSearchSheet;
