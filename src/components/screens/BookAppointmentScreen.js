import React, { useState, useRef, useEffect } from 'react';
import { View, ScrollView, Image, TouchableOpacity, Text, Dimensions, Alert } from 'react-native';
import { Card, ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText, H3Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { SelectionOption } from '../ui-atoms/SelectionOption';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BottomSheet from '../ui-molecules/BottomSheet';
import LocationSelector from '../ui-molecules/LocationSelector';
import { getCenters, createAppointment } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Unsplash image URLs for doctor images
const DOCTOR_IN_PERSON_IMAGE = 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';
const DOCTOR_ONLINE_IMAGE = 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';

const SessionTypeOption = ({ title, imageUrl, selected, onPress }) => {
  return (
    <TouchableOpacity
      style={[twStyles["flex-1"]]}
      onPress={onPress}
    >
      <View style={{ height: 100, width: '100%', overflow: 'hidden' }}>
        <Image
          source={{ uri: imageUrl }}
          style={{ height: 100, width: '100%', resizeMode: 'cover', borderRadius: 12 }}
        />
      </View>
      <View style={[twStyles.row, twStyles["mt-10"]]}>
        <View style={[
          twStyles.center,
          {
            width: 16,
            height: 16,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.primary,
            marginRight: 8,
          }
        ]}>
          {selected && <View style={{
            width: 12,
            height: 12,
            borderRadius: 6,
            backgroundColor: colors.info,
          }} />}
        </View>
        <BodyText>{title}</BodyText>
      </View>
    </TouchableOpacity>
  );
};

const TimeSlot = ({ time, onPress, selected }) => {
  return (
    <TouchableOpacity
      style={[
        {
          backgroundColor: 'white',
          borderRadius: 12,
          paddingVertical: 10,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: selected ? '#1E2A47' : '#E0E0E0',
          backgroundColor: selected ? '#F5F7FA' : 'white',
        }
      ]}
      onPress={onPress}
    >
      <SmallText style={{ color: "rgba(101, 124, 129, 1)", fontFamily: fonts.dmSans.semi }}>{time}</SmallText>
    </TouchableOpacity>
  );
};

const TimeSlotTable = ({ slots, selectedTime, onTimeSelect }) => {
  // Create pairs of slots for two columns
  const rows = [];
  for (let i = 0; i < slots.length; i += 2) {
    rows.push([
      slots[i],
      slots[i + 1] || null // Handle odd number of slots
    ]);
  }

  return (
    <View>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: 'row', marginBottom: 12 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <TimeSlot
              time={row[0].time}
              selected={selectedTime === row[0].time}
              onPress={() => onTimeSelect(row[0].time)}
            />
          </View>
          {row[1] && (
            <View style={{ flex: 1, marginLeft: 10 }}>
              <TimeSlot
                time={row[1].time}
                selected={selectedTime === row[1].time}
                onPress={() => onTimeSelect(row[1].time)}
              />
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

const DateOption = ({ date, day, month, slots, selected, onPress, onLayout }) => {
  return (
    <TouchableOpacity
      style={[
        twStyles.center,
        {
          backgroundColor: selected ? colors.active : colors.disabled,
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: 8,
          marginRight: 8,
        }
      ]}
      onPress={onPress}
      onLayout={onLayout}
    >
      <BodyText style={{ 
        color: selected ? colors.primary : colors.tertiary,
        fontFamily: selected ? fonts.dmSans.bold : fonts.dmSans.regular,
        marginBottom: 4,
      }}>
        {day}, {date} {month}
      </BodyText>
      <SmallText style={{ 
        color: selected ? colors.primary : colors.tertiary,
      }}>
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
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
        slots: Math.floor(Math.random() * 4) + 5
      });
    }
    return dates;
  };

  const dates = generateNextTenDays();
  const [selectedDate, setSelectedDate] = useState(`${dates[0].day}, ${dates[0].date} ${dates[0].month}`);

  const handleProceed = async () => {
    if (!selectedTime || !location) {
      Alert.alert('Error', 'Please select both time and location');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      // Get user data from AsyncStorage
      const userDataString = await AsyncStorage.getItem('userData');
      if (!userDataString) {
        throw new Error('User data not found');
      }
      const userData = JSON.parse(userDataString);
      const patientId = userData.user._id;

      // Find selected center
      const selectedCenter = centers.find(center => center.name === location);
      if (!selectedCenter) {
        throw new Error('Selected center not found');
      }

      // Parse selected date and time
      const [day, date, month] = selectedDate.split(' ');
      const [time, period] = selectedTime.split(' ');
      const [hours, minutes] = time.split(':');
      
      // Convert to 24-hour format
      let hour = parseInt(hours);
      if (period === 'PM' && hour !== 12) hour += 12;
      if (period === 'AM' && hour === 12) hour = 0;

      // Create date object
      const appointmentDate = new Date();
      appointmentDate.setDate(parseInt(date));
      appointmentDate.setMonth(new Date().getMonth()); // Assuming current month
      appointmentDate.setHours(hour, parseInt(minutes), 0, 0);

      // Create appointment input
      const appointmentInput = {
        patient: patientId,
        medium: sessionType === 'in-person' ? 'IN_PERSON' : 'ONLINE',
        visitType: 'FIRST_VISIT',
        center: selectedCenter._id,
        event: {
          startTime: appointmentDate.toISOString(),
          endTime: new Date(appointmentDate.getTime() + 45 * 60000).toISOString() // 45 minutes duration
        }
      };

      // Create appointment
      const response = await createAppointment(appointmentInput);
      
      if (response?.createAppointment?._id) {
        console.log(`Appointment created: ${response.createAppointment._id}`);
        navigation.navigate('BookingConfirmation', {
          sessionType,
          location,
          date: selectedDate,
          time: selectedTime,
          appointmentId: response.createAppointment._id
        });
      } else {
        throw new Error('Failed to create appointment');
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      setError(error.message);
      Alert.alert('Error', error.message || 'Failed to create appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDatePress = (date) => {
    setSelectedDate(`${date.day}, ${date.date} ${date.month}`);
    if (datesScrollRef.current && datePositions[`${date.day}, ${date.date} ${date.month}`] !== undefined) {
      datesScrollRef.current.scrollTo({
        x: Math.max(0, datePositions[`${date.day}, ${date.date} ${date.month}`]),
        animated: true
      });
    }
  };

  const handleDateLayout = (date, event) => {
    const { x, width } = event.nativeEvent.layout;
    datePositions[`${date.day}, ${date.date} ${date.month}`] = x;
    dateWidths[`${date.day}, ${date.date} ${date.month}`] = width;
  };

  // Sample data for time slots
  const timeSlots = [
    { id: 1, time: '10:00AM - 11:00AM' },
    { id: 2, time: '11:00AM - 12:00PM' },
    { id: 3, time: '12:00PM - 1:00PM' },
    { id: 4, time: '1:00PM - 2:00PM' },
    { id: 5, time: '2:00PM - 3:00PM' },
    { id: 6, time: '3:00PM - 4:00PM' },
    { id: 7, time: '4:00PM - 5:00PM' },
    { id: 8, time: '5:00PM - 6:00PM' },
    { id: 9, time: '6:00PM - 7:00PM' },
    { id: 10, time: '7:00PM - 8:00PM' },
  ];

  const LocationSelectorButton = ({ location, onPress }) => {
    return (
      <TouchableOpacity 
        onPress={onPress}
      >
        <Card style={[twStyles.row, twStyles["space-between"]]}>
        <View>
          <SmallText>Select preferred location</SmallText>
          <H3Text style={{ fontSize: 14 }}>{location}</H3Text>
        </View>
        <View style={{
          width: 10,
          height: 10,
          borderTopWidth: 2,
          borderRightWidth: 2,
          borderColor: '#1E2A47',
          transform: [{ rotate: '45deg' }],
        }} />
        </Card>
      </TouchableOpacity>
    );
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Book Appointment" />
      <ScrollView
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={twStyles.container}>
          <View style={[twStyles["mb-32"]]}>
            <H3Text style={[twStyles["mb-10"]]}>Session Type</H3Text>
            <Card>
              <View style={[twStyles.row, twStyles["space-between"], { gap: 20 }]}>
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
            </Card>
          </View>

          <View style={[twStyles["mb-16"]]}>
            <H3Text style={[twStyles["mb-10"]]}>Session details</H3Text>
            <LocationSelectorButton
              location={location || 'Select Location'}
              onPress={() => setLocationSheetVisible(true)}
            />
          </View>
        </ContentContainer>

        <View>
          <H3Text style={[twStyles["px-16"], twStyles["mb-10"]]}>Visit details</H3Text>
          <ScrollView
            ref={datesScrollRef}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={[
              twStyles["px-16"],
              twStyles["py-12"],
              {
                backgroundColor: colors.white,
              }
            ]}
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

        <ContentContainer style={twStyles.container}>
          <TimeSlotTable
            slots={timeSlots}
            selectedTime={selectedTime}
            onTimeSelect={setSelectedTime}
          />

          <View style={[
            twStyles.row,
            twStyles["p-12"],
            twStyles["mt-20"],
            {
              backgroundColor: colors.active,
              borderRadius: 20,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#E0E0E0',
            }
          ]}>
            <View style={[
              twStyles.center,
              {
                width: 24,
                height: 24,
                borderRadius: 16,
                backgroundColor: colors.white,
                marginRight: 12,
              }
            ]}>
              <Text style={{ color: colors.primary, fontSize: 18, fontWeight: 'bold' }}>₹</Text>
            </View>
            <View style={twStyles["flex-1"]}>
              <SmallText style={{ color: colors.primary }}>
                We charge <Text style={{ fontFamily: fonts.dmSans.bold }}>INR 99</Text> to ensure your booking.
                {'\n'}
                It will be adjusted in your final payment.
              </SmallText>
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

      <View style={[
        twStyles["px-16"],
        {
          backgroundColor: '#FFFFFF',
          paddingVertical: 8,
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
        }
      ]}>
        <PrimaryButton
          title={isSubmitting ? "Creating Appointment..." : "Proceed to Confirm"}
          onPress={handleProceed}
          disabled={!selectedTime || !location || isSubmitting}
        />
      </View>
    </GradientLayout>
  );
};

export default BookAppointmentScreen; 