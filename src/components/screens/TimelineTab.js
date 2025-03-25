import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';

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
      backgroundColor: status === 'upcoming' ? '#E8F5E9' : '#FFFFFF',
      borderColor: color
    };
  };

  return (
    <View style={[styles.appointmentCard, getStatusStyles(appointment.status)]}>
      <View style={styles.appointmentHeader}>
        <H2Text style={styles.appointmentType}>{appointment.type}</H2Text>
        {appointment.status !== 'complete' && (
          <TouchableOpacity>
            <Ionicons name="chevron-forward" size={24} color="#1E2A47" />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.appointmentDetails}>
        <BodyText style={styles.doctorName}>{appointment.doctor}</BodyText>
        <View style={styles.appointmentInfo}>
          <BodyText style={styles.infoText}>•{appointment.duration}</BodyText>
          <BodyText style={styles.infoText}>•{appointment.location}</BodyText>
        </View>
      </View>
    </View>
  );
};

const TimelineTab = () => {
  const [activeFilter, setActiveFilter] = useState('all');

  const getFilteredAppointments = () => {
    if (activeFilter === 'all') return APPOINTMENTS;
    return APPOINTMENTS.filter(apt => apt.status === activeFilter);
  };

  const handleFilterPress = (filter) => {
    // If the pressed filter is already active, set it back to 'all'
    setActiveFilter(currentFilter => currentFilter === filter ? 'all' : filter);
  };

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <View>
              <H1Text style={styles.patientName}>Julius Devanand</H1Text>
              <BodyText style={styles.condition}>Right ACL reconstruction</BodyText>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="search" size={24} color="#1E2A47" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="menu" size={24} color="#1E2A47" />
              </TouchableOpacity>
              <Image 
                source={{ uri: PROFILE_IMAGE }} 
                style={styles.profileImage}
              />
            </View>
          </View>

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
                  <BodyText style={styles.date}>{appointment.date}</BodyText>
                  {index < getFilteredAppointments().length - 1 && (
                    <View style={[
                      styles.timelineLine,
                      { backgroundColor: getStatusColor(appointment.status) }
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  patientName: {
    color: '#1E2A47',
    fontSize: 24,
    marginBottom: 4,
  },
  condition: {
    color: '#6B6B6B',
    fontSize: 16,
    marginBottom: 0,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconButton: {
    padding: 8,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  filterContainer: {
    flexDirection: 'row',
    marginBottom: 24,
    gap: 12,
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
    color: '#6B6B6B',
    fontSize: 14,
    marginBottom: 0,
  },
  filterTextActive: {
    color: '#FFFFFF',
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
  },
  date: {
    color: '#6B6B6B',
    fontSize: 14,
    marginBottom: 8,
  },
  timelineLine: {
    width: 2,
    flex: 1,
    backgroundColor: '#E0E0E0',
    marginTop: 8,
  },
  appointmentColumn: {
    flex: 1,
    paddingLeft: 16,
  },
  appointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  appointmentType: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 0,
  },
  appointmentDetails: {
    gap: 4,
  },
  doctorName: {
    color: '#6B6B6B',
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
});

export default TimelineTab; 