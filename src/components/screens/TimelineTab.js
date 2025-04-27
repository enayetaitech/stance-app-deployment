import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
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
import { TextInputField } from '../ui-atoms/Inputs';
import { DashedDivider } from '../ui-atoms/Divider';
import TimelineSearchSheet from '../ui-molecules/TimelineSearchSheet';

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

const AppointmentCard = ({ event, onPress }) => {
  const appointment = event.appointment;
  return (
    <TouchableOpacity 
      style={[styles.appointmentCard, getStatusStyles(appointment.status)]}
      onPress={() => onPress(event)}
    >
      <View style={styles.appointmentHeader}>
        <H3Text style={{ fontSize: 12 }}>{appointment?.treatment?.name || `Visit ${appointment?.status.toLowerCase()}`}</H3Text>
        {appointment.status !== AppointmentStatus.Cancelled && (
          <TouchableOpacity>
            <Ionicons name="chevron-forward" size={12} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>
      <View style={[twStyles["row"], twStyles["space-between"]]}>
          {appointment?.consultant 
            ? <SmallText style={{ fontSize: 11 }}>
              {appointment?.consultant?.profileData?.firstName} {appointment?.consultant?.profileData?.lastName}
              </SmallText>
            : <SmallText style={{ fontSize: 11 }}>• No doctor assigned</SmallText>
          }
          <SmallText style={{ fontSize: 11 }}>• {appointment?.treatment?.duration || '60'} mins</SmallText>
          <SmallText style={{ fontSize: 11 }}>• {appointment?.medium === 'ONLINE' ? 'online' : 'in clinic'}</SmallText>
      </View>
    </TouchableOpacity>
  );
};

const TimelineTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState(FILTER_TYPES.ALL);
  const [userData, setUserData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailsSheetVisible, setDetailsSheetVisible] = useState(false);
  const [isSearchSheetVisible, setSearchSheetVisible] = useState(false);
  const [searchValue, setSearchValue] = useState("");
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
      console.log('___________________________');
      console.log('Loading appointments for user:', userData.user._id);
      console.log('___________________________');
      const response = await getAllAppointments(userData.user._id);
      console.log('response', JSON.stringify(response));
      
      if (response?.events) {
        setEvents(response.events);
      }
    } catch (error) {
      console.log('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredAppointments = () => {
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
          style={[twStyles.scrollView, twStyles["p-20"]]}
          showsVerticalScrollIndicator={false}
        >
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
              <View key={event._id} style={styles.timelineItem}>
                <View style={styles.dateColumn}>
                  <SmallText style={styles.date}>
                    {new Date(event.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </SmallText>
                  {index < getFilteredAppointments().length - 1 && (
                    <View style={[styles.timelineLine]} />
                  )}
                </View>
                <View style={styles.appointmentColumn}>
                  <AppointmentCard event={event} onPress={handleAppointmentPress} />
                </View>
              </View>
            ))}
          </View>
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
          />
        )}
      </BottomSheet>

      <TimelineSearchSheet
        isVisible={isSearchSheetVisible}
        onClose={() => setSearchSheetVisible(false)}
        searchValue={searchValue}
        setSearchValue={setSearchValue}
        searchHistory={searchHistory}
      />
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  dateColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 4,
  },
  date: {
    color: colors.disabledText,
    fontSize: 11,
  },
  timelineLine: {
    flex: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: colors.disabled,
    backgroundColor: colors.disabled,
    marginTop: 4,
  },
  appointmentColumn: {
    flex: 1,
    paddingLeft: 16,
  },
  appointmentCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.disabled,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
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
});

export default TimelineTab; 