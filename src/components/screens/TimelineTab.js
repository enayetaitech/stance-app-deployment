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

// Sample profile image from Unsplash
const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

// Helper function for status colors
const getStatusColor = (status) => {
  switch (status) {
    case 'upcoming':
      return '#4CAF50';
    case 'complete':
      return '#2196F3';
    case 'cancelled':
      return '#FF5252';
    default:
      return '#6B6B6B';
  }
};

// Sample appointment data
const APPOINTMENTS = [
  {
    id: 1,
    date: '15 Mar',
    type: 'Orthopedic Consultation',
    doctor: 'Dr. Sumesh Ashokan',
    duration: '60mins',
    location: 'in clinic',
    status: 'upcoming'
  },
  {
    id: 2,
    date: '17 Feb',
    type: 'Strength & Conditioning',
    doctor: 'Dr. Arjun K. Raj',
    duration: '60mins',
    location: 'in clinic',
    status: 'complete'
  },
  {
    id: 3,
    date: '29 Jan',
    type: 'Strength & Conditioning',
    doctor: 'Dr. Arjun K. Raj',
    duration: '60mins',
    location: 'in clinic',
    status: 'complete'
  },
  {
    id: 4,
    date: '15 Jan',
    type: 'Physiotherapy',
    doctor: 'Dr. Arjun K. Raj',
    duration: '30mins',
    location: 'by self',
    status: 'complete'
  },
  {
    id: 5,
    date: '14 Jan',
    type: 'Physiotherapy',
    doctor: 'Dr. Emily Rajatowski',
    duration: '60mins',
    location: 'in clinic',
    status: 'cancelled'
  },
  {
    id: 6,
    date: '10 Jan',
    type: 'Physiotherapy',
    doctor: 'Dr. Arjun K. Raj',
    duration: '30mins',
    location: 'by self',
    status: 'complete'
  },
  {
    id: 7,
    date: '4 Jan',
    type: 'Orthopedic Consultation',
    doctor: 'Dr. Sumesh Ashokan',
    duration: '60mins',
    location: 'virtual',
    status: 'complete'
  },
  {
    id: 8,
    date: '2 Jan',
    type: 'Orthopedic Consultation',
    doctor: 'Dr. Sumesh Ashokan',
    duration: '45mins',
    location: 'in clinic',
    status: 'cancelled'
  }
];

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

const AppointmentCard = ({ appointment }) => {
  const getStatusStyles = (status) => {
    const color = getStatusColor(status);
    return {
      backgroundColor: status === 'upcoming' ? colors.active : status === "cancelled" ? colors.dangerBG : colors.white,
      borderColor: colors.borderGradient.start
    };
  };

  return (
    <View style={[styles.appointmentCard, getStatusStyles(appointment.status)]}>
      <View style={styles.appointmentHeader}>
        <H3Text style={{ fontSize: 12 }}>{appointment.type}</H3Text>
        {appointment.status !== 'cancelled' && (
          <TouchableOpacity>
            <Ionicons name="chevron-forward" size={12} color={colors.primary} />
          </TouchableOpacity>
        )}
      </View>
      <View style={[twStyles["row"], twStyles["space-between"]]}>
          <SmallText style={{ fontSize: 11 }}>{appointment.doctor}</SmallText>
          <SmallText style={{ fontSize: 11 }}>• {appointment.duration}</SmallText>
          <SmallText style={{ fontSize: 11 }}>• {appointment.location}</SmallText>
      </View>
    </View>
  );
};

const TimelineTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [userData, setUserData] = useState(null);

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

  const getFilteredAppointments = () => {
    if (activeFilter === 'all') return APPOINTMENTS;
    return APPOINTMENTS.filter(apt => apt.status === activeFilter);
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
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <TabScreenHeader
            title={`${userData?.user?.profileData?.firstName || ''} ${userData?.user?.profileData?.lastName || ''}`}
            subtitle="Right ACL reconstruction"
            rightActions={rightActions}
            onProfilePress={() => navigation.navigate('Profile')}
            profileImage={PROFILE_IMAGE}
          />
          <View style={styles.filterContainer}>
            <StatusFilter 
              title="Upcoming" 
              active={activeFilter === 'upcoming'}
              onPress={() => handleFilterPress('upcoming')}
              color="#4CAF50"
            />
            <StatusFilter 
              title="Complete" 
              active={activeFilter === 'complete'}
              onPress={() => handleFilterPress('complete')}
              color="#2196F3"
            />
            <StatusFilter 
              title="Cancelled" 
              active={activeFilter === 'cancelled'}
              onPress={() => handleFilterPress('cancelled')}
              color="#FF5252"
            />
          </View>

          <View style={styles.timeline}>
            {getFilteredAppointments().map((appointment, index) => (
              <View key={appointment.id} style={styles.timelineItem}>
                <View style={styles.dateColumn}>
                  <SmallText style={styles.date}>{appointment.date}</SmallText>
                  {index < getFilteredAppointments().length - 1 && (
                    <View style={[
                      styles.timelineLine
                    ]} />
                  )}
                </View>
                <View style={styles.appointmentColumn}>
                  <AppointmentCard appointment={appointment} />
                </View>
              </View>
            ))}
          </View>
        </ContentContainer>
      </ScrollView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
  },
  timeline: {
    flex: 1,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  dateColumn: {
    width: 60,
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
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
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