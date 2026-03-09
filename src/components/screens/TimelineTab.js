import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons, FontAwesome6 } from '@expo/vector-icons';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { twStyles } from '../../theme/utils';
import { getAllAppointments, getAllReports } from '../../utils/network';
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

        const response = await getAllAppointments(userData.user._id, 'a', cursor, 20);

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
    [userData?.user?._id],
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
      loadReports();
    }
  }, [userData, loadAppointments, loadReports]);

  const handleLoadMore = () => {
    let cursorToUse = nextCursor;
    if (!cursorToUse && events.length > 0 && hasNext) {
      const lastEvent = events[events.length - 1];
      cursorToUse = lastEvent._id || lastEvent.createdAt || null;
    }

    if (cursorToUse && !loadingMore) {
      loadAppointments(cursorToUse, true);
    }
  };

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
    setActiveFilter((currentFilter) => (currentFilter === filter ? FILTER_TYPES.ALL : filter));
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

              {/* Timeline Items */}
              <View>
                {filteredAppointments.map((event, index) => (
                  <TimelineItem
                    key={event._id}
                    event={event}
                    onPress={handleAppointmentPress}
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
                          : 'No appointments found'}
                    </SmallText>
                  </View>
                )}
              </View>

              {/* Load More Button */}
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
