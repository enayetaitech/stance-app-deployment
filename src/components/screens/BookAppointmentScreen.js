import React, { useState, useEffect } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H3Text, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BottomSheet from '../ui-molecules/BottomSheet';
import LocationSelector from '../ui-molecules/LocationSelector';
import { SessionTypeSelector } from '../ui-molecules/SessionTypeSelector';
import { SessionDetailsSelector } from '../ui-molecules/SessionDetailsSelector';
import { getCenters, createAppointment } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VisitDetailsSelector } from '../ui-molecules/VisitDetailsSelector';

const BookAppointmentScreen = ({ navigation }) => {
  const [sessionType, setSessionType] = useState('in-person');
  const [selectedTime, setSelectedTime] = useState(null);
  const [location, setLocation] = useState(null);
  const [isLocationSheetVisible, setLocationSheetVisible] = useState(false);
  const [centers, setCenters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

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

  const handleProceed = async () => {
    if (!selectedTime || !location || !selectedDate) {
      Alert.alert('Error', 'Please select date, time and location');
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);

      const userDataString = await AsyncStorage.getItem('userData');
      if (!userDataString) {
        throw new Error('User data not found');
      }
      const userData = JSON.parse(userDataString);
      const patientId = userData.user._id;

      const selectedCenter = centers.find(center => center.name === location);
      if (!selectedCenter) {
        throw new Error('Selected center not found');
      }

      const [day, date, month] = selectedDate.split(' ');
      const [time, period] = selectedTime.split(' ');
      const [hours, minutes] = time.split(':');
      
      let hour = parseInt(hours);
      if (period === 'PM' && hour !== 12) hour += 12;
      if (period === 'AM' && hour === 12) hour = 0;

      const appointmentDate = new Date();
      appointmentDate.setDate(parseInt(date));
      appointmentDate.setMonth(new Date().getMonth());
      appointmentDate.setHours(hour, parseInt(minutes), 0, 0);

      const appointmentInput = {
        patient: patientId,
        medium: sessionType === 'in-person' ? 'IN_PERSON' : 'ONLINE',
        visitType: 'FIRST_VISIT',
        center: selectedCenter._id,
        event: {
          startTime: appointmentDate.toISOString(),
          endTime: new Date(appointmentDate.getTime() + 45 * 60000).toISOString()
        }
      };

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

  return (
    <GradientLayout>
      <ScreenHeader title="Book Appointment" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <ContentContainer style={twStyles.container}>
          <View style={[twStyles["mb-32"]]}>
            <SessionTypeSelector
              sessionType={sessionType}
              onSessionTypeChange={setSessionType}
            />
          </View>

          <View style={[twStyles["mb-16"]]}>
            <SessionDetailsSelector
              location={location}
              onLocationPress={() => setLocationSheetVisible(true)}
            />
          </View>

        </ContentContainer>

        <View style={[twStyles["mb-24"]]}>
          <VisitDetailsSelector
            onDateSelect={setSelectedDate}
            selectedTime={selectedTime}
            onTimeSelect={setSelectedTime}
          />
        </View>

        <View style={[
          twStyles.row,
          twStyles["m-20"],
          twStyles["p-12"],
          {
            backgroundColor: colors.active,
            borderRadius: 16,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: colors.border,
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
            <SmallText style={{ color: colors.primary, fontSize: 18, fontWeight: 'bold' }}>₹</SmallText>
          </View>
          <View style={twStyles["flex-1"]}>
            <SmallText style={{ color: colors.primary }}>
              We charge <SmallText style={{ fontFamily: fonts.dmSans.bold, color: colors.primary }}>INR 99</SmallText> to ensure your booking.
              {'\n'}
              It will be adjusted in your final payment.
            </SmallText>
          </View>
        </View>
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
          disabled={!selectedTime || !location || !selectedDate || isSubmitting}
        />
      </View>
    </GradientLayout>
  );
};

export default BookAppointmentScreen; 