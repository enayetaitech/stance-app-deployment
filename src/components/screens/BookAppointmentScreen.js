import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, Text } from 'react-native';
import { Card, ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton, BackButton } from '../ui-atoms/Buttons';
import { SelectionOption } from '../ui-atoms/SelectionOption';
import GradientLayout from '../layouts/GradientLayout';

// Unsplash image URLs for doctor images
const DOCTOR_IN_PERSON_IMAGE = 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';
const DOCTOR_ONLINE_IMAGE = 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';

const SessionTypeOption = ({ title, imageUrl, selected, onPress }) => {
  return (
    <TouchableOpacity 
      style={[
        styles.sessionTypeOption, 
        selected && styles.sessionTypeOptionSelected
      ]}
      onPress={onPress}
    >
      <View style={styles.sessionTypeImageContainer}>
        <Image 
          source={{ uri: imageUrl }} 
          style={styles.sessionTypeImage}
          resizeMode="cover"
        />
      </View>
      <View style={styles.radioContainer}>
        <View style={styles.radioOuter}>
          {selected && <View style={styles.radioInner} />}
        </View>
        <BodyText style={styles.sessionTypeText}>{title}</BodyText>
      </View>
    </TouchableOpacity>
  );
};

const TimeSlot = ({ time, onPress, selected }) => {
  return (
    <TouchableOpacity 
      style={[styles.timeSlot, selected && styles.timeSlotSelected]} 
      onPress={onPress}
    >
      <BodyText style={styles.timeSlotText}>{time}</BodyText>
    </TouchableOpacity>
  );
};

const DateOption = ({ date, day, month, slots, selected, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.dateOption, selected && styles.dateOptionSelected]} 
      onPress={onPress}
    >
      <BodyText style={[styles.dateDay, selected && styles.dateDaySelected]}>
        {day}, {date} {month}
      </BodyText>
      <SmallText style={[styles.dateSlots, selected && styles.dateSlotsSelected]}>
        {slots} slots available
      </SmallText>
    </TouchableOpacity>
  );
};

const LocationSelector = ({ location, onPress }) => {
  return (
    <TouchableOpacity style={styles.locationSelector} onPress={onPress}>
      <View>
        <SmallText style={styles.locationLabel}>Location</SmallText>
        <BodyText style={styles.locationText}>{location}</BodyText>
      </View>
      <View style={styles.chevronRight} />
    </TouchableOpacity>
  );
};

const BookAppointmentScreen = ({ navigation }) => {
  const [sessionType, setSessionType] = useState('in-person');
  const [selectedDate, setSelectedDate] = useState('Mon, 24 Feb');
  const [selectedTime, setSelectedTime] = useState(null);
  const [location, setLocation] = useState('Stance, HSR layout');

  const handleBack = () => {
    navigation.goBack();
  };

  const handleProceed = () => {
    navigation.navigate('BookingCrosscheck', {
      sessionType,
      location,
      date: selectedDate,
      time: selectedTime
    });
  };

  const handleLocationPress = () => {
    console.log('Location selection pressed');
    // Show location selection modal/screen
  };

  // Sample data for time slots
  const timeSlots = [
    { id: 1, time: '11:00AM - 11:45AM' },
    { id: 2, time: '12:00PM - 12:45PM' },
    { id: 3, time: '12:45PM - 1:30PM' },
    { id: 4, time: '02:00PM - 02:45PM' },
    { id: 5, time: '03:00PM - 03:45PM' },
    { id: 6, time: '03:45PM - 04:30PM' },
    { id: 7, time: '04:30PM - 05:15PM' },
    { id: 8, time: '05:15PM - 06:00PM' },
  ];

  // Sample data for dates
  const dates = [
    { id: 1, day: 'Mon', date: '24', month: 'Feb', slots: 8 },
    { id: 2, day: 'Tue', date: '25', month: 'Feb', slots: 5 },
    { id: 3, day: 'Wed', date: '26', month: 'Feb', slots: 8 },
  ];

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <BackButton onPress={handleBack} />
            <H1Text>Book Appointment</H1Text>
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Session Type</H2Text>
            <View style={styles.sessionTypeContainer}>
              <SessionTypeOption
                title="In Person"
                imageUrl={DOCTOR_IN_PERSON_IMAGE}
                selected={sessionType === 'in-person'}
                onPress={() => setSessionType('in-person')}
              />
              <SessionTypeOption
                title="Online"
                imageUrl={DOCTOR_ONLINE_IMAGE}
                selected={sessionType === 'online'}
                onPress={() => setSessionType('online')}
              />
            </View>
          </View>

          <H2Text style={styles.sectionTitle}>Session details</H2Text>
          <LocationSelector 
            location={location} 
            onPress={handleLocationPress} 
          />

          <H2Text style={styles.sectionTitle}>Visit details</H2Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.datesContainer}
          >
            {dates.map((date) => (
              <DateOption
                key={date.id}
                day={date.day}
                date={date.date}
                month={date.month}
                slots={date.slots}
                selected={selectedDate === `${date.day}, ${date.date} ${date.month}`}
                onPress={() => setSelectedDate(`${date.day}, ${date.date} ${date.month}`)}
              />
            ))}
          </ScrollView>

          <View style={styles.timeSlotsContainer}>
            {timeSlots.map((slot, index) => (
              <TimeSlot
                key={slot.id}
                time={slot.time}
                selected={selectedTime === slot.time}
                onPress={() => setSelectedTime(slot.time)}
              />
            ))}
          </View>

          <View style={styles.bookingFeeContainer}>
            <View style={styles.bookingFeeIcon}>
              <Text style={styles.bookingFeeIconText}>₹</Text>
            </View>
            <View style={styles.bookingFeeTextContainer}>
              <BodyText style={styles.bookingFeeText}>
                We charge INR 99 to ensure your booking.
              </BodyText>
              <SmallText style={styles.bookingFeeSubtext}>
                It will be adjusted in your final payment.
              </SmallText>
            </View>
          </View>
        </ContentContainer>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Proceed to Confirm"
          onPress={handleProceed}
          disabled={!selectedTime}
        />
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  sessionTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sessionTypeOption: {
    width: '48%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sessionTypeOptionSelected: {
    borderColor: '#1E2A47',
    borderWidth: 2,
  },
  sessionTypeImageContainer: {
    height: 140,
    width: '100%',
    overflow: 'hidden',
  },
  sessionTypeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#1E2A47',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#1E2A47',
  },
  sessionTypeText: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 0,
  },
  locationSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  locationLabel: {
    color: '#6B6B6B',
    marginBottom: 4,
  },
  locationText: {
    color: '#1E2A47',
    fontWeight: 'bold',
    marginBottom: 0,
  },
  chevronRight: {
    width: 10,
    height: 10,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#1E2A47',
    transform: [{ rotate: '45deg' }],
  },
  datesContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  dateOption: {
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    padding: 16,
    marginRight: 8,
    minWidth: 160,
  },
  dateOptionSelected: {
    backgroundColor: '#1E2A47',
  },
  dateDay: {
    color: '#1E2A47',
    fontWeight: 'bold',
    marginBottom: 4,
  },
  dateDaySelected: {
    color: 'white',
  },
  dateSlots: {
    color: '#6B6B6B',
  },
  dateSlotsSelected: {
    color: '#E0E0E0',
  },
  timeSlotsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  timeSlot: {
    width: '48%',
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  timeSlotSelected: {
    borderColor: '#1E2A47',
    borderWidth: 2,
    backgroundColor: '#F5F7FA',
  },
  timeSlotText: {
    color: '#1E2A47',
    marginBottom: 0,
  },
  bookingFeeContainer: {
    flexDirection: 'row',
    backgroundColor: '#F9F9F9',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginTop: 8,
  },
  bookingFeeIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bookingFeeIconText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  bookingFeeTextContainer: {
    flex: 1,
  },
  bookingFeeText: {
    color: '#1E2A47',
    marginBottom: 2,
  },
  bookingFeeSubtext: {
    color: '#6B6B6B',
  },
  footer: {
    backgroundColor: '#F5F7F0',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
});

export default BookAppointmentScreen; 