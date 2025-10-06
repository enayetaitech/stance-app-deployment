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
  const [location, setLocation] = useState('');
  const [isLocationSheetVisible, setLocationSheetVisible] = useState(false);
  const [centers, setCenters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]}`;
  });
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [patientCenter, setPatientCenter] = useState(null);
  const [selectedCenterId, setSelectedCenterId] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);

  useEffect(() => {
    loadPatientCenter();
  }, []);

  useEffect(() => {
    if (patientCenter) {
      fetchCenters();
    }
  }, [patientCenter]);

  const loadPatientCenter = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        const centers = userData.user?.profileData?.centers;
        if (centers && centers.length > 0) {
          const centerData = centers[0];
          const centerIdValue = typeof centerData === 'string' ? centerData : centerData._id;
          const centerName = typeof centerData === 'object' ? centerData.name : null;
          
          setPatientCenter(centerIdValue);
          setSelectedCenterId(centerIdValue);
          
          if (centerName) {
            setLocation(String(centerName));
          }
        }
      }
    } catch (error) {
      console.log('Error loading patient center:', error);
    }
  };

  const fetchCenters = async () => {
    try {
      setIsLoading(true);
      const response = await getCenters();
      setCenters(response.centers);
      
      if (response.centers.length > 0 && patientCenter) {
        // Find patient's center
        const patientCenterData = response.centers.find(c => c._id === patientCenter);
        if (patientCenterData && !location) {
          setLocation(String(patientCenterData.name || ''));
        }
      }
    } catch (error) {
      console.error('Error fetching centers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLocationSelect = (locationName) => {
    setLocation(String(locationName || ''));
    const selectedCenter = centers.find(center => center.name === locationName);
    if (selectedCenter) {
      setSelectedCenterId(selectedCenter._id);
    }
    setLocationSheetVisible(false);
  };

  const handleProceed = () => {
    if (!selectedTime || !location) {
      Alert.alert('Error', 'Please select time and location');
      return;
    }

    const selectedCenter = centers.find(center => center.name === location);
    if (!selectedCenter) {
      Alert.alert('Error', 'Selected center not found');
      return;
    }

    // Navigate to confirmation screen with all booking details
    navigation.navigate('BookingConfirmation', {
      sessionType,
      location,
      date: selectedDate,
      time: selectedTime,
      consultant: selectedConsultant,
      selectedTime: selectedTime,
      timeSlots: timeSlots,
      selectedCenter: selectedCenter
    });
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
{/* 
          <View style={[twStyles["mb-16"]]}>
            <SessionDetailsSelector
              location={location}
              onLocationPress={() => setLocationSheetVisible(true)}
            />
          </View> */}

        </ContentContainer>

        <View style={[twStyles["mb-24"]]}>
          <VisitDetailsSelector
            onDateSelect={(date) => {
              setSelectedDate(date);
            }}
            selectedTime={selectedTime}
            onTimeSelect={(timeSlot) => {
              setSelectedTime(timeSlot.id);
              setSelectedConsultant({
                id: timeSlot.consultantId,
                name: timeSlot.consultantName
              });
            }}
            onTimeSlotsUpdate={setTimeSlots}
            selectedCenterId={selectedCenterId}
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
              We charge <SmallText style={{ fontFamily: fonts.dmSans.bold, color: colors.primary }}>INR 100</SmallText> to ensure your booking.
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
            name: String(center.name || 'Unknown Center'),
            address: center.address ? `${String(center.address.street || '')}, ${String(center.address.city || '')}, ${String(center.address.state || '')} ${String(center.address.zip || '')}`.trim() : 'No address available'
          }))}
          selectedLocation={String(location || '')}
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
          title="Proceed to Confirm"
          onPress={handleProceed}
          disabled={!selectedTime || !location}
        />
      </View>
    </GradientLayout>
  );
};

export default BookAppointmentScreen; 