import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, Text } from 'react-native';
import { Card, ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText, H3Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { SelectionOption } from '../ui-atoms/SelectionOption';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BottomSheet from '../ui-molecules/BottomSheet';
import LocationSelector from '../ui-molecules/LocationSelector';
import { getCenters } from '../../utils/network';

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

const DateOption = ({ date, day, month, slots, selected, onPress, onLayout }) => {
  return (
    <TouchableOpacity
      style={[styles.dateOption, selected && styles.dateOptionSelected]}
      onPress={onPress}
      onLayout={onLayout}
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

const BookAppointmentScreen = ({ navigation }) => {
  const [sessionType, setSessionType] = useState('in-person');
  const [selectedTime, setSelectedTime] = useState(null);
  const [location, setLocation] = useState(null);
  const [isLocationSheetVisible, setLocationSheetVisible] = useState(false);
  const [centers, setCenters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const datesScrollRef = useRef(null);
  const datePositions = useRef({}).current;
  const dateWidths = useRef({}).current;

  useEffect(() => {
    fetchCenters();
  }, []);

  const fetchCenters = async () => {
    try {
      setIsLoading(true);
      const response = await getCenters();
      setCenters(response.centers);
      if (response.centers.length > 0) {
        setLocation(response.centers[0].name);
      }
    } catch (error) {
      console.error('Error fetching centers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocationSelect = (locationName) => {
    setLocation(locationName);
    setLocationSheetVisible(false);
  };

  const generateNextTenDays = () => {
    const dates = [];
    const today = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    for (let i = 0; i < 10; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        id: i + 1,
        day: days[date.getDay()],
        date: date.getDate().toString(),
        month: months[date.getMonth()],
        slots: Math.floor(Math.random() * 4) + 5 // Random slots between 5-8
      });
    }
    return dates;
  };

  const dates = generateNextTenDays();
  const [selectedDate, setSelectedDate] = useState(`${dates[0].day}, ${dates[0].date} ${dates[0].month}`);

  const handleProceed = () => {
    navigation.navigate('BookingCrosscheck', {
      sessionType,
      location,
      date: selectedDate,
      time: selectedTime
    });
  };

  const handleDatePress = (date) => {
    setSelectedDate(`${date.day}, ${date.date} ${date.month}`);
    // Scroll to the position of the selected date
    if (datesScrollRef.current && datePositions[`${date.day}, ${date.date} ${date.month}`] !== undefined) {
      datesScrollRef.current.scrollTo({
        x: Math.max(0, datePositions[`${date.day}, ${date.date} ${date.month}`]),
        animated: true
      });
    }
  };

  const handleDateLayout = (date, event) => {
    const { x, width } = event.nativeEvent.layout;
    // Store both position and width of each date option
    datePositions[`${date.day}, ${date.date} ${date.month}`] = x;
    dateWidths[`${date.day}, ${date.date} ${date.month}`] = width;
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

  const LocationSelectorButton = ({ location, onPress }) => {
    return (
      <TouchableOpacity style={styles.locationSelector} onPress={onPress}>
        <View>
          <SmallText style={styles.locationLabel}>Select preferred location</SmallText>
          <BodyText style={styles.locationText}>{location}</BodyText>
        </View>
        <View style={styles.chevronRight} />
      </TouchableOpacity>
    );
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Book Appointment" />
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.section}>
            <H3Text style={styles.sectionTitle}>Session Type</H3Text>
            <View style={styles.sessionTypeWrapper}>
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
          </View>

          <View style={styles.section}>
            <H3Text style={styles.sectionTitle}>Session details</H3Text>
            <LocationSelectorButton
              location={location || 'Select Location'}
              onPress={() => setLocationSheetVisible(true)}
            />
          </View>
        </ContentContainer>

        <View>
          <H3Text style={styles.datesSectionTitle}>Visit details</H3Text>
          <ScrollView
            ref={datesScrollRef}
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
                onPress={() => handleDatePress(date)}
                onLayout={(event) => handleDateLayout(date, event)}
              />
            ))}
          </ScrollView>
        </View>

        <ContentContainer style={styles.container}>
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
                We charge <Text style={styles.bookingFeeTextBold}>INR 99</Text> to ensure your booking.
                {'\n'}
                It will be adjusted in your final payment.
              </BodyText>
            </View>
          </View>
        </ContentContainer>
      </ScrollView>

      <BottomSheet
        isVisible={isLocationSheetVisible}
        onClose={() => setLocationSheetVisible(false)}
        title="Select Location"
      >
        <LocationSelector
          locations={centers.map(center => ({
            name: center.name,
            address: `${center.address.street}, ${center.address.city}, ${center.address.state} ${center.address.zip}`
          }))}
          selectedLocation={location}
          onLocationSelect={handleLocationSelect}
        />
      </BottomSheet>

      <View style={styles.footer}>
        <PrimaryButton
          title="Proceed to Confirm"
          onPress={handleProceed}
          disabled={!selectedTime || !location}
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
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 0,
    paddingBottom: 0,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 10,
  },
  datesSectionTitle: {
    marginBottom: 10,
    marginHorizontal: 24,
  },
  sessionTypeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sessionTypeWrapper: {
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sessionTypeOption: {
    width: '48%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F9F9F9',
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
    fontFamily: 'Poppins-Medium',
    fontSize: 14,
    color: '#1E2A47',
    marginBottom: 0,
  },
  locationSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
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
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  dateOption: {
    backgroundColor: '#F0F0F0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  dateOptionSelected: {
    backgroundColor: '#2F2F32',
  },
  dateDay: {
    color: '#1C1A4B66',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
  },
  dateDaySelected: {
    color: 'white',
  },
  dateSlots: {
    color: '#1C1A4B33',
    fontSize: 11,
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
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  timeSlotSelected: {
    borderColor: '#1E2A47',
    borderWidth: 1,
    backgroundColor: '#F5F7FA',
  },
  timeSlotText: {
    color: '#1E2A47',
    fontFamily: 'Poppins-Medium',
    fontSize: 12,
    lineHeight: 18,
  },
  bookingFeeContainer: {
    flexDirection: 'row',
    backgroundColor: '#F9F9F9',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  bookingFeeIcon: {
    width: 24,
    height: 24,
    borderRadius: 16,
    backgroundColor: '#07F4A5',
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
    color: '#1C1A4B',
    marginBottom: 2,
    fontFamily: 'Poppins-Medium',
    fontSize: 11,
    lineHeight: 16,
  },
  bookingFeeTextBold: {
    fontFamily: 'Poppins-Bold',
    fontSize: 11,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
});

export default BookAppointmentScreen; 