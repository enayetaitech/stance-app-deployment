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

const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';


const getStatusStyles = (status) => {
  let backgroundColor = '#DEF1F7';
  if (status === 'PAID' || status === 'VISITED') {
    backgroundColor = '#FFFFFF';
  } else if (status === 'CANCELLED') {
    backgroundColor = '#F7E6DE';
  }
  return {
    backgroundColor,
    borderColor: colors.borderGradient.start
  };
};

const StatusFilter = ({ title, active, onPress, color }) => (
  <TouchableOpacity 
    style={[styles.filterButton, active && { backgroundColor: color }]} 
    onPress={onPress}
  >
    <View style={[styles.filterDot, { backgroundColor: color }]} />
    <BodyText style={[styles.filterText, active && styles.filterTextActive]}>
      {title}
    </BodyText>
  </TouchableOpacity>
);

const AppointmentCard = ({ event }) => {
  const appointment = event.appointment;
  return (
    <View style={[styles.appointmentCard, getStatusStyles(appointment.status)]}>
      <View style={styles.appointmentHeader}>
        <H3Text style={{ fontSize: 12 }}>{appointment?.treatment?.name || 'Visit ' + appointment?.status.toLowerCase()}</H3Text>
        {appointment.status !== 'CANCELLED' && (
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
    </View>
  );
};

const TimelineTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [userData, setUserData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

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
    if (activeFilter === 'all') return events;
    return events.filter(event => event.appointment.status === activeFilter);
  };

  const handleFilterPress = (filter) => {
    setActiveFilter(currentFilter => currentFilter === filter ? 'all' : filter);
  };

  const rightActions = [
    {
      icon: 'search',
      onPress: () => console.log('Search pressed')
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
          profileImage={PROFILE_IMAGE}
        />

        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.filterContainer}>
            <StatusFilter 
              title="Upcoming" 
              active={activeFilter === 'UPCOMING'}
              onPress={() => handleFilterPress('UPCOMING')}
              color="#DEF1F7"
            />
            <StatusFilter 
              title="Complete" 
              active={activeFilter === 'COMPLETE'}
              onPress={() => handleFilterPress('COMPLETE')}
              color="#FFFFFF"
            />
            <StatusFilter 
              title="Cancelled" 
              active={activeFilter === 'CANCELLED'}
              onPress={() => handleFilterPress('CANCELLED')}
              color="#F7E6DE"
            />
          </View>

          <View style={styles.timeline}>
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
                  <AppointmentCard 
                    event={event} 
                  />
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
    paddingHorizontal: 20,
  },
  timeline: {
    flex: 1,
  },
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
  appointmentDetails: {
    gap: 4,
  },
  doctorName: {
    color: colors.primary,
    fontSize: 14,
    marginBottom: 0,
  },
  appointmentInfo: {
    flexDirection: 'row',
    gap: 8,
  },
  infoText: {
    color: '#6B6B6B',
    fontSize: 14,
    marginBottom: 0,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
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
    color: colors.white,
  },
});

export default TimelineTab; 