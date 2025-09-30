import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, H3Text, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { getAllAppointments } from '../../utils/network';
import { AppointmentStatus } from '../../generated/graphql';
import BottomSheet from '../ui-molecules/BottomSheet';
import AppointmentDetailsSheet from '../ui-molecules/AppointmentDetailsSheet';
import TimelineSearchSheet from '../ui-molecules/TimelineSearchSheet';
import { TimelineItem } from '../ui-molecules/TimelineComponents';

const FILTER_TYPES = {
  ALL: 'all',
  CANCELLED: 'CANCELLED',
  COMPLETE: 'COMPLETE',
  UPCOMING: 'UPCOMING'
};

const STATUS_COLORS = {
  [AppointmentStatus.Booked]: '#DEF1F7',
  [AppointmentStatus.TokenPaid]: '#DEF1F7',
  [AppointmentStatus.InvoiceGenerated]: '#DEF1F7',
  [AppointmentStatus.Cancelled]: '#F7E6DE',
  [AppointmentStatus.Paid]: '#FFFFFF',
  [AppointmentStatus.Visited]: '#FFFFFF',
};

const FILTER_CONFIG = {
  [FILTER_TYPES.UPCOMING]: {
    title: 'Upcoming',
    color: STATUS_COLORS[AppointmentStatus.Booked],
    statuses: [AppointmentStatus.Booked, AppointmentStatus.TokenPaid, AppointmentStatus.InvoiceGenerated]
  },
  [FILTER_TYPES.CANCELLED]: {
    title: 'Cancelled',
    color: STATUS_COLORS[AppointmentStatus.Cancelled],
    statuses: [AppointmentStatus.Cancelled]
  },
  [FILTER_TYPES.COMPLETE]: {
    title: 'Complete',
    color: STATUS_COLORS[AppointmentStatus.Paid],
    statuses: [AppointmentStatus.Paid, AppointmentStatus.Visited]
  }
};

const getStatusStyles = (status) => ({
  backgroundColor: STATUS_COLORS[status] || '#FFFFFF',
  borderColor: colors.borderGradient.start
});

const StatusFilter = ({ title, active, onPress, color }) => (
  <TouchableOpacity 
    style={[styles.filterButton, active && { backgroundColor: color, borderColor: colors.borderGradient.primary }]} 
    onPress={onPress}
  >
    <View style={[styles.filterDot, { backgroundColor: color }]} />
    <BodyText style={[styles.filterText, active && styles.filterTextActive]}>
      {title}
    </BodyText>
  </TouchableOpacity>
);

const TimelineTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState(FILTER_TYPES.ALL);
  const [userData, setUserData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailsSheetVisible, setDetailsSheetVisible] = useState(false);
  const [isSearchSheetVisible, setSearchSheetVisible] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const searchHistory = [
    "Glute bridges",
    "Sumesh Ashokan",
    "Clamshells"
  ];

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    if (userData?.user?._id) {
      loadAppointments();
    }
  }, [userData]);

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

  const loadAppointments = async () => {
    try {
      setLoading(true);

      // TODO: Remove this. It's a hack to get all appointments without cache.
      const response = await getAllAppointments(userData.user._id, 'a');
      
      if (response?.events?.data) {
        setEvents(response.events.data);
      } else {
        setEvents([]);
      }
    } catch (error) {
      console.log('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchResults = (results) => {
    setSearchResults(results);
  };

  const getFilteredAppointments = () => {
    if (searchValue && searchResults.length > 0) {
      return searchResults;
    }
    
    if (activeFilter === FILTER_TYPES.ALL) return events;
    
    const filterConfig = FILTER_CONFIG[activeFilter];
    if (!filterConfig) return events;

    if (activeFilter === FILTER_TYPES.UPCOMING) {
      return events.filter(event => 
        event.appointment.status !== AppointmentStatus.Cancelled && 
        event.appointment.status !== AppointmentStatus.Paid && 
        event.appointment.status !== AppointmentStatus.Visited
      );
    }

    return events.filter(event => 
      filterConfig.statuses.includes(event.appointment.status)
    );
  };

  const handleFilterPress = (filter) => {
    setActiveFilter(currentFilter => currentFilter === filter ? FILTER_TYPES.ALL : filter);
  };

  const handleAppointmentPress = (event) => {
    setSelectedAppointment(event);
    setDetailsSheetVisible(true);
  };

  const handleCloseDetailsSheet = () => {
    setDetailsSheetVisible(false);
    setSelectedAppointment(null);
  };

  const handleClearSearch = () => {
    setSearchValue("");
    setSearchResults([]);
    handleSearchResults([]);
  };

  const rightActions = [
    {
      icon: 'search',
      onPress: () => setSearchSheetVisible(true)
    },
    {
      icon: 'menu',
      onPress: () => console.log('Menu pressed')
    }
  ];

  return (
    <GradientLayout>
      <View style={twStyles.container}>
        <TabScreenHeader
          title="Your"
          subtitle="Appointments"
          rightActions={rightActions}
          onProfilePress={() => navigation.navigate('Profile')}
        />

        <ScrollView 
          style={[twStyles.scrollView, twStyles["px-20"]]}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <View style={[twStyles.center, twStyles["py-40"]]}>
              <ActivityIndicator size="large" color="#132644" />
            </View>
          ) : (
            <>
              {searchValue && searchResults.length > 0 && (
                <View style={[styles.searchPill, twStyles["mb-16"]]}>
                  <BodyText style={styles.searchPillText}>
                    Showing results with - '{searchValue}'
                  </BodyText>
                  <TouchableOpacity onPress={handleClearSearch}>
                    <Ionicons name="close" size={16} color={colors.primary} />
                  </TouchableOpacity>
                </View>
              )}

              <View style={[twStyles.row, twStyles["mb-20"], twStyles["gap-6"]]}>
                {Object.entries(FILTER_CONFIG).map(([filter, config]) => (
                  <StatusFilter 
                    key={filter}
                    title={config.title}
                    active={activeFilter === filter}
                    onPress={() => handleFilterPress(filter)}
                    color={config.color}
                  />
                ))}
              </View>

              <View>
                {getFilteredAppointments().map((event, index) => (
                  <TimelineItem
                    key={event._id}
                    event={event}
                    onPress={handleAppointmentPress}
                    isLastItem={index === getFilteredAppointments().length - 1}
                    searchTerm={searchValue}
                  />
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </View>

      <BottomSheet
        isVisible={isDetailsSheetVisible}
        onClose={handleCloseDetailsSheet}
      >
        {selectedAppointment && (
          <AppointmentDetailsSheet 
            event={selectedAppointment}
            onClose={handleCloseDetailsSheet}
            searchTerm={searchValue}
          />
        )}
      </BottomSheet>

      <TimelineSearchSheet
        isVisible={isSearchSheetVisible}
        onClose={() => setSearchSheetVisible(false)}
        searchValue={searchValue}
        setSearchValue={setSearchValue}
        searchHistory={searchHistory}
        onSearchResults={handleSearchResults}
      />
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
  },
  filterDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 4,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  filterText: {
    color: colors.primary,
    fontSize: 14,
    marginBottom: 0,
  },
  filterTextActive: {
    color: colors.primary,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primaryButtonGradient.start,
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  searchPillText: {
    color: colors.primary,
    fontSize: 14,
    marginRight: 8,
  },
});

export default TimelineTab; 