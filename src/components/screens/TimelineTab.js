import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { twStyles } from '../../theme/utils';
import { cancelAppointment, getAllAppointments, getAllReports } from '../../utils/network';
import { AppointmentStatus } from '../../generated/graphql';
import BottomSheet from '../ui-molecules/BottomSheet';
import AppointmentDetailsSheet from '../ui-molecules/AppointmentDetailsSheet';
import TimelineSearchSheet from '../ui-molecules/TimelineSearchSheet';
import { TimelineItem } from '../ui-molecules/TimelineComponents';
import StanceHealthLoader from '../ui-molecules/StanceHealthLoader';

const SEARCH_HISTORY_KEY = 'timeline_search_history';
const MAX_HISTORY_ITEMS = 10;

const FILTER_TYPES = {
  ALL: 'all',
  CANCELLED: 'CANCELLED',
  COMPLETE: 'COMPLETE',
  UPCOMING: 'UPCOMING',
};

const CANCELLED_DATE_FILTERS = {
  ALL: 'ALL',
  CURRENT_MONTH: 'CURRENT_MONTH',
  LAST_MONTH: 'LAST_MONTH',
  LAST_X_DAYS: 'LAST_X_DAYS',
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

const getMonthRange = (year, month) => {
  const start = new Date(year, month, 1, 0, 0, 0, 0);
  const end = new Date(year, month + 1, 0, 23, 59, 59, 999);

  return {
    from: start.getTime(),
    to: end.getTime(),
  };
};

const getCancelledRange = (filterType, customDays) => {
  const now = new Date();

  if (filterType === CANCELLED_DATE_FILTERS.CURRENT_MONTH) {
    return getMonthRange(now.getFullYear(), now.getMonth());
  }

  if (filterType === CANCELLED_DATE_FILTERS.LAST_MONTH) {
    return getMonthRange(now.getFullYear(), now.getMonth() - 1);
  }

  if (filterType === CANCELLED_DATE_FILTERS.LAST_X_DAYS) {
    const parsedDays = Number.parseInt(customDays, 10);
    if (!Number.isFinite(parsedDays) || parsedDays <= 0) return null;

    const from = new Date();
    from.setHours(0, 0, 0, 0);
    from.setDate(from.getDate() - (parsedDays - 1));

    return {
      from: from.getTime(),
      to: now.getTime(),
    };
  }

  return null;
};

const getCancelledFilterLabel = (filterType, customDays) => {
  switch (filterType) {
    case CANCELLED_DATE_FILTERS.CURRENT_MONTH:
      return 'Cancelled in current month';
    case CANCELLED_DATE_FILTERS.LAST_MONTH:
      return 'Cancelled in last month';
    case CANCELLED_DATE_FILTERS.LAST_X_DAYS:
      return customDays ? `Cancelled in last ${customDays} day(s)` : 'Cancelled in last X day(s)';
    default:
      return 'All cancelled appointments';
  }
};

const TimelineTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState(FILTER_TYPES.ALL);
  const [cancelledDateFilter, setCancelledDateFilter] = useState(CANCELLED_DATE_FILTERS.ALL);
  const [cancelledDaysInput, setCancelledDaysInput] = useState('');
  const [userData, setUserData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasNext, setHasNext] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailsSheetVisible, setDetailsSheetVisible] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [cancelingAppointmentId, setCancelingAppointmentId] = useState(null);

  // Report data state
  const [reportMap, setReportMap] = useState({});
  const [allExerciseNames, setAllExerciseNames] = useState([]);
  const [exerciseFilter, setExerciseFilter] = useState(null);

  // Search sheet state
  const [isSearchSheetVisible, setSearchSheetVisible] = useState(false);
  const [searchHistory, setSearchHistory] = useState([]);

  useEffect(() => {
    loadUserData();
    loadSearchHistory();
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

  const loadSearchHistory = async () => {
    try {
      const historyString = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
      if (historyString) {
        setSearchHistory(JSON.parse(historyString));
      }
    } catch (error) {
      console.log('Error loading search history:', error);
    }
  };

  const saveSearchHistory = async (term) => {
    if (!term || !term.trim()) return;
    try {
      const updated = [term, ...searchHistory.filter((h) => h !== term)].slice(0, MAX_HISTORY_ITEMS);
      setSearchHistory(updated);
      await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updated));
    } catch (error) {
      console.log('Error saving search history:', error);
    }
  };

  // Load reports and build reportMap
  const loadReports = useCallback(async () => {
    if (!userData?.user?._id) return;

    try {
      const response = await getAllReports(userData.user._id);
      const reports = response?.reports || [];
      const map = {};

      for (const report of reports) {
        if (!report?.appointment?._id) continue;

        const appointmentId = report.appointment._id;
        const plans = report.records?.plan?.plans || [];
        const rpeValue = report.records?.rpe?.value ?? null;

        const exercises = plans
          .filter((plan) => plan.exercise)
          .map((plan) => {
            const exerciseName =
              typeof plan.exercise === 'string'
                ? plan.exercise
                : plan.exercise?.name || 'Unknown Exercise';

            const sets = (plan.set || []).map((s) => ({
              reps: s.repetitions,
              weight: s.load,
              unit: s.unit || 'kg',
            }));

            // Calculate total weight for display
            const totalWeight = sets.length > 0
              ? `${sets[0].weight || 0}${sets[0].unit || 'kg'}`
              : '';

            return {
              name: exerciseName,
              weight: totalWeight,
              sets,
            };
          });

        map[appointmentId] = {
          exercises,
          rpe: rpeValue,
          clinicalDetails: report.records?.clinicalDetails || null,
          subjectiveAssessment: report.records?.subjectiveAssessment || null,
          objectiveAssessment: report.records?.objectiveAssessment || null,
          provisionalDiagnosis: report.records?.provisionalDiagnosis || null,
          subjectiveGoals: report.records?.subjectiveGoals || [],
          objectiveGoals: report.records?.objectiveGoals || [],
          recommendations: report.records?.recommendations || null,
          advice: report.records?.plan?.advice || null,
          doctorsNote: report.records?.doctorsNote || null,
          documents: report.records?.document || [],
        };
      }

      setReportMap(map);
    } catch (error) {
      console.log('Error loading reports:', error);
    }
  }, [userData?.user?._id]);

  const loadAppointments = useCallback(
    async (cursor = null, append = false) => {
      if (!userData?.user?._id) return;

      try {
        if (append) {
          setLoadingMore(true);
        } else {
          setLoading(true);
        }

        const appointmentFilter =
          activeFilter === FILTER_TYPES.CANCELLED
            ? {
                status: AppointmentStatus.Cancelled,
              }
            : null;

        const response = await getAllAppointments(userData.user._id, 'a', cursor, 20, {
          appointmentFilter,
        });

        if (response?.events?.data) {
          const validEvents = response.events.data.filter(
            (event) => event?.appointment && event?.appointment?.status,
          );

          if (append) {
            setEvents((prevEvents) => [...prevEvents, ...validEvents]);
          } else {
            setEvents(validEvents);
          }

          let nextCursorValue = response.events.pagination?.nextCursor;
          const hasNextValue = response.events.pagination?.hasNext || false;

          if (
            (!nextCursorValue || nextCursorValue === '') &&
            hasNextValue &&
            validEvents.length > 0
          ) {
            const lastEvent = validEvents[validEvents.length - 1];
            if (lastEvent._id) {
              nextCursorValue = lastEvent._id;
            } else if (lastEvent.createdAt) {
              nextCursorValue = lastEvent.createdAt.toString();
            } else {
              nextCursorValue = null;
            }
          } else if (!nextCursorValue || nextCursorValue === '') {
            nextCursorValue = null;
          }

          setNextCursor(nextCursorValue);
          setHasNext(hasNextValue);
        } else {
          if (!append) setEvents([]);
          setNextCursor(null);
          setHasNext(false);
        }
      } catch (error) {
        console.log('Error loading appointments:', error);
        if (!append) setEvents([]);
        setNextCursor(null);
        setHasNext(false);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [activeFilter, userData?.user?._id],
  );

  const performCancelAppointment = useCallback(
    async (event) => {
      const appointmentId = event?.appointment?._id;
      if (!appointmentId) return;

      try {
        setCancelingAppointmentId(event._id);
        await cancelAppointment(appointmentId, 'PATIENT_REQUEST');
        Alert.alert(
          'Appointment cancelled',
          'This appointment has been cancelled. A cancellation charge will be applied.',
        );
        loadAppointments();
      } catch (error) {
        console.error('Error cancelling appointment:', error);
        Alert.alert(
          'Cancellation failed',
          'Unable to cancel the appointment. Please try again.',
        );
      } finally {
        setCancelingAppointmentId(null);
      }
    },
    [loadAppointments],
  );

  const handleCancelPress = useCallback(
    (event) => {
      Alert.alert(
        'Cancel appointment',
        'Cancelling this appointment will incur a charge. Do you want to proceed?',
        [
          { text: 'No', style: 'cancel' },
          { text: 'Yes, cancel', onPress: () => performCancelAppointment(event) },
        ],
      );
    },
    [performCancelAppointment],
  );

  useEffect(() => {
    const namesSet = new Set();

    events.forEach((event) => {
      const appointmentId = event?.appointment?._id;
      if (!appointmentId) return;
      const data = reportMap[appointmentId];
      if (!data?.exercises || data.exercises.length === 0) return;

      data.exercises.forEach((exercise) => {
        const name = exercise?.name;
        if (name && name !== 'Unknown Exercise') {
          namesSet.add(name);
        }
      });
    });

    setAllExerciseNames([...namesSet].sort());
  }, [events, reportMap]);

  useEffect(() => {
    if (userData?.user?._id) {
      loadAppointments();
    }
  }, [userData, loadAppointments]);

  useEffect(() => {
    if (userData?.user?._id) {
      loadReports();
    }
  }, [userData, loadReports]);

  const handleLoadMore = useCallback(() => {
    let cursorToUse = nextCursor;
    if (!cursorToUse && events.length > 0 && hasNext) {
      const lastEvent = events[events.length - 1];
      cursorToUse = lastEvent._id || lastEvent.createdAt || null;
    }

    if (cursorToUse && !loadingMore) {
      loadAppointments(cursorToUse, true);
    }
  }, [events, hasNext, loadAppointments, loadingMore, nextCursor]);

  const handleTimelineScroll = useCallback(
    ({ nativeEvent }) => {
      if (loading || loadingMore || !hasNext) return;

      const { layoutMeasurement, contentOffset, contentSize } = nativeEvent;
      const distanceFromBottom =
        contentSize.height - (layoutMeasurement.height + contentOffset.y);

      if (distanceFromBottom < 160) {
        handleLoadMore();
      }
    },
    [handleLoadMore, hasNext, loading, loadingMore],
  );

  const getFilteredAppointments = () => {
    let filteredEvents = events;
    const now = Date.now();

    // Filter by status
    if (activeFilter !== FILTER_TYPES.ALL) {
      const filterConfig = FILTER_CONFIG[activeFilter];
      if (filterConfig) {
        if (activeFilter === FILTER_TYPES.UPCOMING) {
          // Future appointments that aren't cancelled — includes Paid status
          // (e.g. online bookings paid in advance are still upcoming)
          filteredEvents = events.filter(
            (event) =>
              event.appointment.status !== AppointmentStatus.Cancelled &&
              (event.startTime ?? 0) >= now,
          );
        } else if (activeFilter === FILTER_TYPES.COMPLETE) {
          // Only past appointments count as complete
          filteredEvents = events.filter(
            (event) =>
              filterConfig.statuses.includes(event.appointment.status) &&
              (event.startTime ?? 0) < now,
          );
        } else {
          filteredEvents = events.filter((event) =>
            filterConfig.statuses.includes(event.appointment.status),
          );
        }
      }
    }

    if (activeFilter === FILTER_TYPES.CANCELLED) {
      const cancelledRange = getCancelledRange(cancelledDateFilter, cancelledDaysInput);

      if (cancelledRange) {
        filteredEvents = filteredEvents.filter((event) => {
          const cancelledAt = event?.appointment?.cancelledAt;
          if (!cancelledAt) return false;
          return cancelledAt >= cancelledRange.from && cancelledAt <= cancelledRange.to;
        });
      }
    }

    // Filter by exercise name
    if (exerciseFilter) {
      const lowerFilter = exerciseFilter.toLowerCase();
      filteredEvents = filteredEvents.filter((event) => {
        const appointmentId = event?.appointment?._id;
        const data = appointmentId ? reportMap[appointmentId] : null;
        if (!data?.exercises) return false;
        return data.exercises.some((ex) => ex.name?.toLowerCase() === lowerFilter);
      });
    }

    // Filter by text search (case-insensitive, ignores leading/trailing spaces)
    const trimmedSearch = searchValue.trim();
    if (trimmedSearch) {
      const lowerSearchTerm = trimmedSearch.toLowerCase();
      filteredEvents = filteredEvents.filter((event) => {
        const consultantName = event.appointment?.consultant?.profileData
          ? `${event.appointment.consultant.profileData.firstName || ''} ${event.appointment.consultant.profileData.lastName || ''}`.toLowerCase()
          : '';
        const treatmentName = event.appointment?.treatment?.name?.toLowerCase() || '';
        return consultantName.includes(lowerSearchTerm) || treatmentName.includes(lowerSearchTerm);
      });
    }

    return filteredEvents;
  };

  const handleFilterPress = (filter) => {
    setActiveFilter((currentFilter) => {
      const nextFilter = currentFilter === filter ? FILTER_TYPES.ALL : filter;

      if (nextFilter !== FILTER_TYPES.CANCELLED) {
        setCancelledDateFilter(CANCELLED_DATE_FILTERS.ALL);
        setCancelledDaysInput('');
      }

      return nextFilter;
    });
  };

  const handleCancelledPresetPress = (filterType) => {
    setCancelledDateFilter(filterType);
    if (filterType !== CANCELLED_DATE_FILTERS.LAST_X_DAYS) {
      setCancelledDaysInput('');
    }
  };

  const handleCancelledDaysApply = () => {
    const parsedDays = Number.parseInt(cancelledDaysInput, 10);
    if (!Number.isFinite(parsedDays) || parsedDays <= 0) {
      setCancelledDateFilter(CANCELLED_DATE_FILTERS.ALL);
      return;
    }

    setCancelledDateFilter(CANCELLED_DATE_FILTERS.LAST_X_DAYS);
  };

  const handleAppointmentPress = (event) => {
    if (event?.appointment && event?.appointment?.status) {
      setSelectedAppointment(event);
      setDetailsSheetVisible(true);
    }
  };

  const handleCloseDetailsSheet = () => {
    setDetailsSheetVisible(false);
    setSelectedAppointment(null);
  };

  const handleSearchPress = () => {
    setSearchSheetVisible(true);
  };

  const handleExerciseSelect = (exerciseName) => {
    setExerciseFilter(exerciseName);
    setSearchValue('');
    saveSearchHistory(exerciseName);
  };

  const handleTextSearch = (text) => {
    setSearchValue(text);
    setExerciseFilter(null);
    if (text) saveSearchHistory(text);
  };

  const handleClearExerciseFilter = () => {
    setExerciseFilter(null);
  };

  const handleClearSearch = () => {
    setSearchValue('');
  };

  const filteredAppointments = getFilteredAppointments();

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
          onScroll={handleTimelineScroll}
          scrollEventThrottle={16}
        >
          {loading ? (
            <View style={[twStyles.center, twStyles['py-40'], { minHeight: 300 }]}>
              <StanceHealthLoader data="appointments" />
            </View>
          ) : (
            <>
              {/* Search Bar - Tappable to open search sheet */}
              <TouchableOpacity
                style={[styles.searchContainer, twStyles['mb-16']]}
                onPress={handleSearchPress}
                activeOpacity={0.7}
              >
                <Ionicons
                  name="search"
                  size={20}
                  color={colors.tertiary}
                  style={styles.searchIcon}
                />
                <BodyText style={styles.searchPlaceholder}>
                  {searchValue || 'Search exercises, consultants...'}
                </BodyText>
                {searchValue ? (
                  <TouchableOpacity onPress={handleClearSearch} style={styles.clearIcon}>
                    <Ionicons name="close" size={20} color={colors.tertiary} />
                  </TouchableOpacity>
                ) : null}
              </TouchableOpacity>

              {/* Active exercise filter chip */}
              {exerciseFilter && (
                <View style={[styles.exerciseFilterRow, twStyles['mb-12']]}>
                  <View style={styles.exerciseFilterChip}>
                    <FontAwesome6 name="dumbbell" size={12} color={colors.primary} />
                    <BodyText style={styles.exerciseFilterText}>{exerciseFilter}</BodyText>
                    <TouchableOpacity onPress={handleClearExerciseFilter} style={{ marginLeft: 6 }}>
                      <Ionicons name="close-circle" size={18} color={colors.primary} />
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {/* Search results count */}
              {(searchValue || exerciseFilter) && filteredAppointments.length > 0 && (
                <View style={[styles.searchPill, twStyles['mb-16']]}>
                  <BodyText style={styles.searchPillText}>
                    {filteredAppointments.length} result(s)
                    {exerciseFilter ? ` for '${exerciseFilter}'` : searchValue ? ` for '${searchValue}'` : ''}
                  </BodyText>
                </View>
              )}

              {/* Status Filters */}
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

              {activeFilter === FILTER_TYPES.CANCELLED && (
                <View style={[styles.cancelledFilterPanel, twStyles['mb-16']]}>
                  <SmallText style={styles.cancelledFilterLabel}>Cancelled Filter</SmallText>

                  <View style={styles.cancelledFilterRow}>
                    <TouchableOpacity
                      style={[
                        styles.cancelledChip,
                        cancelledDateFilter === CANCELLED_DATE_FILTERS.CURRENT_MONTH &&
                          styles.cancelledChipActive,
                      ]}
                      onPress={() => handleCancelledPresetPress(CANCELLED_DATE_FILTERS.CURRENT_MONTH)}
                    >
                      <BodyText style={styles.cancelledChipText}>Current month</BodyText>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.cancelledChip,
                        cancelledDateFilter === CANCELLED_DATE_FILTERS.LAST_MONTH &&
                          styles.cancelledChipActive,
                      ]}
                      onPress={() => handleCancelledPresetPress(CANCELLED_DATE_FILTERS.LAST_MONTH)}
                    >
                      <BodyText style={styles.cancelledChipText}>Last month</BodyText>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={[
                        styles.cancelledChip,
                        cancelledDateFilter === CANCELLED_DATE_FILTERS.ALL &&
                          styles.cancelledChipActive,
                      ]}
                      onPress={() => handleCancelledPresetPress(CANCELLED_DATE_FILTERS.ALL)}
                    >
                      <BodyText style={styles.cancelledChipText}>All</BodyText>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cancelledCustomRow}>
                    <TextInput
                      value={cancelledDaysInput}
                      onChangeText={setCancelledDaysInput}
                      placeholder="X days"
                      placeholderTextColor={colors.tertiary}
                      keyboardType="number-pad"
                      style={styles.cancelledDaysInput}
                    />

                    <TouchableOpacity
                      style={[
                        styles.cancelledApplyButton,
                        cancelledDateFilter === CANCELLED_DATE_FILTERS.LAST_X_DAYS &&
                          styles.cancelledApplyButtonActive,
                      ]}
                      onPress={handleCancelledDaysApply}
                    >
                      <BodyText style={styles.cancelledApplyButtonText}>Apply</BodyText>
                    </TouchableOpacity>
                  </View>

                  <SmallText style={styles.cancelledSummary}>
                    {getCancelledFilterLabel(cancelledDateFilter, cancelledDaysInput)}
                  </SmallText>
                </View>
              )}

              {/* Timeline Items */}
              <View>
                {filteredAppointments.map((event, index) => (
                  <TimelineItem
                    key={event._id}
                    event={event}
                    onPress={handleAppointmentPress}
                    onCancel={handleCancelPress}
                    cancelingAppointmentId={cancelingAppointmentId}
                    isLastItem={index === filteredAppointments.length - 1}
                    searchTerm={searchValue}
                    reportData={reportMap[event?.appointment?._id]}
                    exerciseFilter={exerciseFilter}
                  />
                ))}

                {filteredAppointments.length === 0 && !loading && (
                  <View style={[twStyles.center, twStyles['py-40']]}>
                    <SmallText style={{ color: colors.disabledText }}>
                      {exerciseFilter
                        ? `No appointments found with '${exerciseFilter}'`
                        : searchValue
                          ? `No results for '${searchValue}'`
                          : activeFilter === FILTER_TYPES.CANCELLED
                            ? `No ${getCancelledFilterLabel(cancelledDateFilter, cancelledDaysInput).toLowerCase()}`
                          : 'No appointments found'}
                    </SmallText>
                  </View>
                )}
              </View>

              {loadingMore && (
                <View style={[twStyles.center, twStyles['py-20']]}>
                  <ActivityIndicator size="small" color={colors.primary} />
                </View>
              )}
            </>
          )}
        </ScrollView>
      </View>

      {/* Appointment Details Bottom Sheet */}
      <BottomSheet isVisible={isDetailsSheetVisible} onClose={handleCloseDetailsSheet}>
        {selectedAppointment && (
          <AppointmentDetailsSheet
            event={selectedAppointment}
            onClose={handleCloseDetailsSheet}
            searchTerm={searchValue}
            navigation={navigation}
            reportData={reportMap[selectedAppointment?.appointment?._id]}
            onCancelSuccess={() => {
              handleCloseDetailsSheet();
              loadAppointments();
            }}
          />
        )}
      </BottomSheet>

      {/* Search Bottom Sheet */}
      <TimelineSearchSheet
        isVisible={isSearchSheetVisible}
        onClose={() => setSearchSheetVisible(false)}
        searchHistory={searchHistory}
        exerciseNames={allExerciseNames}
        onExerciseSelect={handleExerciseSelect}
        onTextSearch={handleTextSearch}
      />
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
    paddingVertical: 14,
  },
  searchIcon: {
    marginRight: 12,
  },
  searchPlaceholder: {
    flex: 1,
    color: colors.tertiary,
    fontSize: 14,
    marginBottom: 0,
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
  exerciseFilterRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseFilterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(217, 252, 115, 0.3)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primaryButtonGradient.start,
  },
  exerciseFilterText: {
    color: colors.primary,
    fontSize: 14,
    marginLeft: 8,
    marginBottom: 0,
    fontFamily: fonts.dmSans.semi,
  },
  cancelledFilterPanel: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    borderRadius: 16,
    padding: 14,
  },
  cancelledFilterLabel: {
    color: colors.tertiary,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cancelledFilterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  cancelledChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    marginBottom: 8,
  },
  cancelledChipActive: {
    backgroundColor: STATUS_COLORS[AppointmentStatus.Cancelled],
    borderColor: colors.borderGradient.primary,
  },
  cancelledChipText: {
    color: colors.primary,
    fontSize: 13,
    marginBottom: 0,
  },
  cancelledCustomRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cancelledDaysInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    borderRadius: 12,
    paddingHorizontal: 14,
    color: colors.primary,
    fontFamily: fonts.dmSans.regular,
    backgroundColor: '#F9F9F9',
  },
  cancelledApplyButton: {
    marginLeft: 10,
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
  },
  cancelledApplyButtonActive: {
    backgroundColor: STATUS_COLORS[AppointmentStatus.Cancelled],
    borderColor: colors.borderGradient.primary,
  },
  cancelledApplyButtonText: {
    color: colors.primary,
    marginBottom: 0,
    fontFamily: fonts.dmSans.semi,
  },
  cancelledSummary: {
    color: colors.tertiary,
    marginTop: 10,
    marginBottom: 0,
  },
});

export default TimelineTab;
