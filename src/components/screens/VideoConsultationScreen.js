import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import { PrimaryButton } from '../ui-atoms/Buttons';

const ConsultantCard = ({ name, onPress }) => (
  <TouchableOpacity style={styles.consultantCard} onPress={onPress}>
    <BodyText style={styles.consultantName}>{name}</BodyText>
    <Ionicons name="chevron-forward" size={24} color="#1E2A47" />
  </TouchableOpacity>
);

const DateButton = ({ date, day, slots, selected, onPress }) => (
  <TouchableOpacity 
    style={[
      styles.dateButton,
      selected && styles.dateButtonSelected
    ]} 
    onPress={onPress}
  >
    <BodyText style={[
      styles.dateText,
      selected && styles.dateTextSelected
    ]}>{day}, {date}</BodyText>
    <BodyText style={[
      styles.slotsText,
      selected && styles.slotsTextSelected
    ]}>{slots} slots available</BodyText>
  </TouchableOpacity>
);

const TimeButton = ({ time, selected, onPress }) => (
  <TouchableOpacity 
    style={[
      styles.timeButton,
      selected && styles.timeButtonSelected
    ]} 
    onPress={onPress}
  >
    <BodyText style={[
      styles.timeText,
      selected && styles.timeTextSelected
    ]}>{time}</BodyText>
  </TouchableOpacity>
);

const VideoConsultationScreen = ({ navigation }) => {
  const [selectedDate, setSelectedDate] = useState('24 Feb');
  const [selectedTime, setSelectedTime] = useState(null);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleConfirmBooking = () => {
    // Handle booking confirmation
    console.log('Booking confirmed:', { date: selectedDate, time: selectedTime });
  };

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity style={styles.backButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={24} color="#1E2A47" />
            </TouchableOpacity>
            <H1Text style={styles.headerTitle}>Video consultation</H1Text>
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Session details</H2Text>
            <ConsultantCard 
              name="Dr. Sumesh Ashokan"
              onPress={() => console.log('Select consultant')}
            />
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Date & time</H2Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.datesContainer}
            >
              <DateButton
                day="Mon"
                date="24 Feb"
                slots="8 slots"
                selected={selectedDate === '24 Feb'}
                onPress={() => setSelectedDate('24 Feb')}
              />
              <DateButton
                day="Tue"
                date="25 Feb"
                slots="6 slots"
                selected={selectedDate === '25 Feb'}
                onPress={() => setSelectedDate('25 Feb')}
              />
              <DateButton
                day="Wed"
                date="26 Feb"
                slots="5 slots"
                selected={selectedDate === '26 Feb'}
                onPress={() => setSelectedDate('26 Feb')}
              />
            </ScrollView>

            <View style={styles.timeSlotsContainer}>
              <View style={styles.timeRow}>
                <TimeButton
                  time="10AM"
                  selected={selectedTime === '10AM'}
                  onPress={() => setSelectedTime('10AM')}
                />
                <TimeButton
                  time="10:45AM"
                  selected={selectedTime === '10:45AM'}
                  onPress={() => setSelectedTime('10:45AM')}
                />
                <TimeButton
                  time="11:30AM"
                  selected={selectedTime === '11:30AM'}
                  onPress={() => setSelectedTime('11:30AM')}
                />
              </View>
              <View style={styles.timeRow}>
                <TimeButton
                  time="12:15PM"
                  selected={selectedTime === '12:15PM'}
                  onPress={() => setSelectedTime('12:15PM')}
                />
                <TimeButton
                  time="1PM"
                  selected={selectedTime === '1PM'}
                  onPress={() => setSelectedTime('1PM')}
                />
                <TimeButton
                  time="1:45PM"
                  selected={selectedTime === '1:45PM'}
                  onPress={() => setSelectedTime('1:45PM')}
                />
              </View>
            </View>
          </View>
        </ContentContainer>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Confirm Booking"
          onPress={handleConfirmBooking}
          style={styles.confirmButton}
        />
      </View>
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
    alignItems: 'center',
    marginBottom: 32,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    color: '#1E2A47',
    marginBottom: 0,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    color: '#1E2A47',
    marginBottom: 16,
  },
  consultantCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  consultantName: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 0,
  },
  datesContainer: {
    marginBottom: 16,
  },
  dateButton: {
    backgroundColor: '#F5F7F0',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    minWidth: 120,
  },
  dateButtonSelected: {
    backgroundColor: '#1E2A47',
  },
  dateText: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 4,
  },
  dateTextSelected: {
    color: '#FFFFFF',
  },
  slotsText: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 0,
  },
  slotsTextSelected: {
    color: '#FFFFFF',
    opacity: 0.8,
  },
  timeSlotsContainer: {
    gap: 12,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  timeButton: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  timeButtonSelected: {
    backgroundColor: '#1E2A47',
  },
  timeText: {
    fontSize: 14,
    color: '#1E2A47',
    marginBottom: 0,
  },
  timeTextSelected: {
    color: '#FFFFFF',
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  confirmButton: {
    backgroundColor: '#1E2A47',
  },
});

export default VideoConsultationScreen; 