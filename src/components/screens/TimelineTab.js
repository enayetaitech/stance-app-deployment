import React, { useState, useEffect, useCallback } from 'react';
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
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasNext, setHasNext] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailsSheetVisible, setDetailsSheetVisible] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    loadUserData();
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

  const loadAppointments = useCallback(
    async (cursor = null, append = false) => {
      if (!userData?.user?._id) {
        console.log('Cannot load appointments: userData not available');
        return;
      }

      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        console.log('Loading appointments with cursor:', cursor, 'append:', append);

        // TODO: Remove this. It's a hack to get all appointments without cache.
        const response = await getAllAppointments(userData.user._id, 'a', cursor, 20);

        console.log('Appointments response:', {
          dataLength: response?.events?.data?.length,
          pagination: response?.events?.pagination,
        });

        if (response?.events?.data) {
          // Filter out any events without valid appointment data
          // This prevents blank drawers from opening when appointment data is missing
          const validEvents = response.events.data.filter(
            (event) => event?.appointment && event?.appointment?.status,
          );

          console.log('Valid events after filtering:', validEvents.length);

          if (append) {
            setEvents((prevEvents) => {
              const newEvents = [...prevEvents, ...validEvents];
              console.log('Appended events. Total now:', newEvents.length);
              return newEvents;
            });
          } else {
            setEvents(validEvents);
            console.log('Set initial events:', validEvents.length);
          }

          // Update pagination state
          // Handle empty string cursor - if hasNext is true but cursor is empty,
          // we'll generate a cursor from the last event
          let nextCursorValue = response.events.pagination?.nextCursor;
          const hasNextValue = response.events.pagination?.hasNext || false;

          // If cursor is empty/null but we have more data, generate cursor from last event
          if (
            (!nextCursorValue || nextCursorValue === '') &&
            hasNextValue &&
            validEvents.length > 0
          ) {
            const lastEvent = validEvents[validEvents.length - 1];
            // Use the event's _id as cursor (backend accepts ObjectId as cursor)
            if (lastEvent._id) {
              nextCursorValue = lastEvent._id;
              console.log('Generated cursor from last event _id:', nextCursorValue);
            } else if (lastEvent.createdAt) {
              // Fallback: create base64 encoded cursor in format "createdAt:timestamp"
              try {
                const cursorString = `createdAt:${lastEvent.createdAt}`;
                // Note: In React Native, we can't use Buffer, so we'll use btoa if available
                // or just use the timestamp directly
                nextCursorValue = lastEvent.createdAt.toString();
                console.log('Generated cursor from last event createdAt:', nextCursorValue);
              } catch (error) {
                console.log('Error generating cursor:', error);
                nextCursorValue = null;
              }
            } else {
              nextCursorValue = null;
            }
          } else if (!nextCursorValue || nextCursorValue === '') {
            nextCursorValue = null;
          }

          console.log('Pagination state:', {
            nextCursor: nextCursorValue,
            hasNext: hasNextValue,
            originalCursor: response.events.pagination?.nextCursor,
            validEventsCount: validEvents.length,
          });

          setNextCursor(nextCursorValue);
          setHasNext(hasNextValue);
        } else {
          if (!append) {
            setEvents([]);
          }
          setNextCursor(null);
          setHasNext(false);
        }
      } catch (error) {
        console.log('Error loading appointments:', error);
        if (!append) {
          setEvents([]);
        }
        setNextCursor(null);
        setHasNext(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [userData?.user?._id],
  );

  useEffect(() => {
    if (userData?.user?._id) {
      loadAppointments();
    }
  }, [userData, loadAppointments]);

  const handleLoadMore = () => {
    console.log('Load More clicked:', {
      nextCursor,
      hasNext,
      loadingMore,
      eventsCount: events.length,
    });

    // If we don't have a cursor but have more data, try to generate one from the last event
    let cursorToUse = nextCursor;
    if (!cursorToUse && events.length > 0 && hasNext) {
      const lastEvent = events[events.length - 1];
      cursorToUse = lastEvent._id || lastEvent.createdAt || null;
      console.log('Generated cursor from last event for load more:', cursorToUse);
    }

    if (cursorToUse && !loadingMore) {
      console.log('Calling loadAppointments with cursor:', cursorToUse);
      loadAppointments(cursorToUse, true);
    } else {
      console.log('Load More conditions not met:', {
        hasCursor: !!cursorToUse,
        notLoading: !loadingMore,
        hasNext,
      });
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

              {/* Load More Button - Show if we have more data available */}
              {hasNext && !loading && (
                <View style={[twStyles.center, twStyles['py-20']]}>
                  <TouchableOpacity
                    style={[styles.loadMoreButton, loadingMore && styles.loadMoreButtonDisabled]}
                    onPress={handleLoadMore}
                    disabled={loadingMore || !nextCursor}
                  >
                    {loadingMore ? (
                      <ActivityIndicator size="small" color={colors.primary} />
                    ) : (
                      <BodyText style={styles.loadMoreText}>Load More</BodyText>
                    )}
                  </TouchableOpacity>
                </View>
              )}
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
  loadMoreButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 20,
    backgroundColor: colors.primaryButtonGradient.start,
    borderWidth: 1,
    borderColor: colors.borderGradient.primary,
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadMoreText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 0,
  },
  loadMoreButtonDisabled: {
    opacity: 0.6,
  },
});

export default TimelineTab;
