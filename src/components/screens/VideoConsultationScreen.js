import React, { useState } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H3Text, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { SessionDetailsSelector } from '../ui-molecules/SessionDetailsSelector';
import { VisitDetailsSelector } from '../ui-molecules/VisitDetailsSelector';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const VideoConsultationScreen = ({ navigation }) => {
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirmBooking = async () => {
    if (!selectedTime || !selectedDate) {
      Alert.alert('Error', 'Please select date and time');
      return;
    }

    try {
      setIsSubmitting(true);
      // TODO: Implement video consultation booking logic
      console.log('Booking confirmed:', { date: selectedDate, time: selectedTime });
      navigation.navigate('BookingConfirmation', {
        sessionType: 'video',
        date: selectedDate,
        time: selectedTime,
      });
    } catch (error) {
      console.error('Error creating appointment:', error);
      Alert.alert('Error', error.message || 'Failed to create appointment');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Video Consultation" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={twStyles.container}>
          <View style={[twStyles['px-20'], twStyles['mt-32']]}>
            <SessionDetailsSelector
              location="Online Video Consultation"
              onLocationPress={() => {}}
              disabled={true}
            />
          </View>

          <View style={[twStyles['mt-32']]}>
            <VisitDetailsSelector
              onDateSelect={setSelectedDate}
              selectedTime={selectedTime}
              onTimeSelect={setSelectedTime}
              title="Date & Time"
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          twStyles['px-16'],
          {
            backgroundColor: '#FFFFFF',
            paddingVertical: 8,
            borderTopWidth: 1,
            borderTopColor: '#E0E0E0',
          },
        ]}
      >
        <PrimaryButton
          title={isSubmitting ? 'Creating Appointment...' : 'Proceed to Confirm'}
          onPress={handleConfirmBooking}
          disabled={!selectedTime || !selectedDate || isSubmitting}
        />
      </View>
    </GradientLayout>
  );
};

export default VideoConsultationScreen;
