import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, H3Text, SmallText } from '../ui-atoms/Typography';
import { TextInputField } from '../ui-atoms/Inputs';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { getAllAppointments } from '../../utils/network';
import { AppointmentStatus } from '../../generated/graphql';
import BottomSheet from '../ui-molecules/BottomSheet';
import AppointmentDetailsSheet from '../ui-molecules/AppointmentDetailsSheet';
import { TimelineItem } from '../ui-molecules/TimelineComponents';

const FILTER_TYPES = {
  ALL: 'all',
  CANCELLED: 'CANCELLED',
  COMPLETE: 'COMPLETE',
  UPCOMING: 'UPCOMING',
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
    statuses: [
      AppointmentStatus.Booked,
      AppointmentStatus.TokenPaid,
      AppointmentStatus.InvoiceGenerated,
    ],
  },
  [FILTER_TYPES.CANCELLED]: {
    title: 'Cancelled',
    color: STATUS_COLORS[AppointmentStatus.Cancelled],
    statuses: [AppointmentStatus.Cancelled],
  },
  [FILTER_TYPES.COMPLETE]: {
    title: 'Complete',
    color: STATUS_COLORS[AppointmentStatus.Paid],
    statuses: [AppointmentStatus.Paid, AppointmentStatus.Visited],
  },
};

const getStatusStyles = (status) => ({
  backgroundColor: STATUS_COLORS[status] || '#FFFFFF',
  borderColor: colors.borderGradient.start,
});

const StatusFilter = ({ title, active, onPress, color }) => (
  <TouchableOpacity
    style={[
      styles.filterButton,
      active && { backgroundColor: color, borderColor: colors.borderGradient.primary },
    ]}
    onPress={onPress}
  >
    <View style={[styles.filterDot, { backgroundColor: color }]} />
    <BodyText style={[styles.filterText, active && styles.filterTextActive]}>{title}</BodyText>
  </TouchableOpacity>
);

const TimelineTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState(FILTER_TYPES.ALL);
  const [userData, setUserData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailsSheetVisible, setDetailsSheetVisible] = useState(false);
  const [searchValue, setSearchValue] = useState('');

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
        // Filter out any events without valid appointment data
        // This prevents blank drawers from opening when appointment data is missing
        const validEvents = response.events.data.filter(
          (event) => event?.appointment && event?.appointment?.status,
        );
        setEvents(validEvents);
      } else {
        setEvents([]);
      }
    } catch (error) {
      console.log('Error loading appointments:', error);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const filterAppointmentsBySearch = (appointments, searchTerm) => {
    if (!searchTerm.trim()) return appointments;

    const lowerSearchTerm = searchTerm.toLowerCase();
    return appointments.filter((event) => {
      const consultantName = event.appointment?.consultant?.profileData
        ? `${event.appointment.consultant.profileData.firstName || ''} ${event.appointment.consultant.profileData.lastName || ''}`.toLowerCase()
        : '';
      const treatmentName = event.appointment?.treatment?.name?.toLowerCase() || '';

      return consultantName.includes(lowerSearchTerm) || treatmentName.includes(lowerSearchTerm);
    });
  };

  const getFilteredAppointments = () => {
    let filteredEvents = events;

    // First filter by status
    if (activeFilter !== FILTER_TYPES.ALL) {
      const filterConfig = FILTER_CONFIG[activeFilter];
      if (filterConfig) {
        if (activeFilter === FILTER_TYPES.UPCOMING) {
          filteredEvents = events.filter(
            (event) =>
              event.appointment.status !== AppointmentStatus.Cancelled &&
              event.appointment.status !== AppointmentStatus.Paid &&
              event.appointment.status !== AppointmentStatus.Visited,
          );
        } else {
          filteredEvents = events.filter((event) =>
            filterConfig.statuses.includes(event.appointment.status),
          );
        }
      }
    }

    // Then filter by search term
    return filterAppointmentsBySearch(filteredEvents, searchValue);
  };

  const handleFilterPress = (filter) => {
    setActiveFilter((currentFilter) => (currentFilter === filter ? FILTER_TYPES.ALL : filter));
  };

  const handleAppointmentPress = (event) => {
    // Validate that the event has valid appointment data before opening drawer
    if (event?.appointment && event?.appointment?.status) {
      setSelectedAppointment(event);
      setDetailsSheetVisible(true);
    } else {
      console.warn('Cannot open appointment details: missing appointment data', event);
    }
  };

  const handleCloseDetailsSheet = () => {
    setDetailsSheetVisible(false);
    setSelectedAppointment(null);
  };

  const handleClearSearch = () => {
    setSearchValue('');
  };

  const rightActions = [
    {
      icon: 'menu',
      onPress: () => console.log('Menu pressed'),
    },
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
          style={[twStyles.scrollView, twStyles['px-20']]}
          showsVerticalScrollIndicator={false}
        >
          {loading ? (
            <View style={[twStyles.center, twStyles['py-40']]}>
              <ActivityIndicator size="large" color="#132644" />
            </View>
          ) : (
            <>
              {/* Search Field */}
              <View style={[styles.searchContainer, twStyles['mb-16']]}>
                <Ionicons
                  name="search"
                  size={20}
                  color={colors.tertiary}
                  style={styles.searchIcon}
                />
                <TextInputField
                  value={searchValue}
                  onChangeText={setSearchValue}
                  placeholder="Search by consultant name or appointment name"
                  style={{ marginBottom: 0, flex: 1 }}
                  inputStyle={styles.searchInput}
                />
                {searchValue ? (
                  <TouchableOpacity onPress={handleClearSearch} style={styles.clearIcon}>
                    <Ionicons name="close" size={20} color={colors.tertiary} />
                  </TouchableOpacity>
                ) : null}
              </View>

              {searchValue && getFilteredAppointments().length > 0 && (
                <View style={[styles.searchPill, twStyles['mb-16']]}>
                  <BodyText style={styles.searchPillText}>
                    {getFilteredAppointments().length} result(s) for '{searchValue}'
                  </BodyText>
                </View>
              )}

              <View style={[twStyles.row, twStyles['mb-20']]}>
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
                    navigation={navigation}
                    onCancelSuccess={() => {
                      handleCloseDetailsSheet();
                      loadAppointments();
                    }}
                  />
                ))}
              </View>
            </>
          )}
        </ScrollView>
      </View>

      <BottomSheet isVisible={isDetailsSheetVisible} onClose={handleCloseDetailsSheet}>
        {selectedAppointment && (
          <AppointmentDetailsSheet
            event={selectedAppointment}
            onClose={handleCloseDetailsSheet}
            searchTerm={searchValue}
            navigation={navigation}
            onCancelSuccess={() => {
              handleCloseDetailsSheet();
              loadAppointments();
            }}
          />
        )}
      </BottomSheet>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    borderWidth: 0,
    padding: 0,
    margin: 0,
  },
  clearIcon: {
    marginLeft: 12,
    padding: 4,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    marginRight: 6,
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
