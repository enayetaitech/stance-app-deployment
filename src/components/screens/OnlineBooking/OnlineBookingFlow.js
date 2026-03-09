import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, BackHandler } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import GradientLayout from '../../layouts/GradientLayout';
import ScreenHeader from '../../ui-molecules/ScreenHeader';
import ServiceSelectionStep from './ServiceSelectionStep';
import ConsultantSlotSelectionStep from './ConsultantSlotSelectionStep';
import PaymentStep from './PaymentStep';
import BookingConfirmedStep from './BookingConfirmedStep';
import { DEFAULT_ORGANIZATION_ID } from '../../../utils/constants';
import { executeMutation } from '../../../utils/network';
import { UPDATE_PATIENT_MUTATION } from '../../../utils/queries';

const STEPS = {
  SERVICE_SELECTION: 'service-selection',
  SLOT_SELECTION: 'slot-selection',
  PAYMENT: 'payment',
  CONFIRMED: 'confirmed',
};

const OnlineBookingFlow = ({ navigation }) => {
  const [currentStep, setCurrentStep] = useState(STEPS.SERVICE_SELECTION);
  const [userData, setUserData] = useState(null);
  const [bookingData, setBookingData] = useState({
    service: null,
    designation: null,
    isNewUser: false,
    consultant: null,
    slot: null,
    centerId: null,
    centerName: null,
    appointment: null,
    meetingLink: null,
  });

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
    return () => backHandler.remove();
  }, [currentStep]);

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

  const handleBackPress = () => {
    if (currentStep === STEPS.SERVICE_SELECTION) {
      navigation.goBack();
      return true;
    }
    if (currentStep === STEPS.SLOT_SELECTION) {
      setCurrentStep(STEPS.SERVICE_SELECTION);
      return true;
    }
    if (currentStep === STEPS.PAYMENT) {
      Alert.alert('Cancel Payment', 'Are you sure you want to cancel the payment?', [
        { text: 'No', style: 'cancel' },
        { text: 'Yes', onPress: () => setCurrentStep(STEPS.SLOT_SELECTION) },
      ]);
      return true;
    }
    if (currentStep === STEPS.CONFIRMED) {
      // Don't allow going back from confirmation
      navigation.navigate('MainTabs');
      return true;
    }
    return false;
  };

  const handleServiceSelect = (service, designation, isNewUser) => {
    setBookingData((prev) => ({
      ...prev,
      service,
      designation,
      isNewUser,
    }));
    setCurrentStep(STEPS.SLOT_SELECTION);
  };

  const handleSlotSelect = (consultantId, slot, centerId, centerName) => {
    setBookingData((prev) => ({
      ...prev,
      consultant: { id: consultantId },
      slot,
      centerId,
      centerName,
    }));
    setCurrentStep(STEPS.PAYMENT);
  };

  const handlePaymentSuccess = async (appointment) => {
    const patientId = userData?.user?._id;

    // Update patient status from LEAD to ACTIVE after successful payment.
    // Uses skipAuth:true (API key) because new users have no JWT token.
    if (patientId) {
      try {
        await executeMutation(UPDATE_PATIENT_MUTATION, {
          id: patientId,
          input: { status: 'ACTIVE' },
        }, { skipAuth: true });
        console.log('✅ Patient status updated to ACTIVE');
      } catch (err) {
        console.error('❌ Failed to update patient status:', err);
      }
    }

    // Mark user as repeat for future booking sessions
    try {
      await AsyncStorage.setItem('booking-user-type', 'repeat');
    } catch (e) {
      console.log('Error updating booking-user-type:', e);
    }
    setBookingData((prev) => ({
      ...prev,
      appointment,
      meetingLink: appointment?.meetingLink,
    }));
    setCurrentStep(STEPS.CONFIRMED);
  };

  const handlePaymentSkip = async (appointment) => {
    // For cases where payment is skipped (e.g., prepaid users)
    try {
      await AsyncStorage.setItem('booking-user-type', 'repeat');
    } catch (e) {
      console.log('Error updating booking-user-type:', e);
    }
    setBookingData((prev) => ({
      ...prev,
      appointment,
      meetingLink: appointment?.meetingLink,
    }));
    setCurrentStep(STEPS.CONFIRMED);
  };

  const handleBackToHome = () => {
    navigation.navigate('MainTabs');
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case STEPS.SERVICE_SELECTION:
        return 'Select Service';
      case STEPS.SLOT_SELECTION:
        return 'Select Time Slot';
      case STEPS.PAYMENT:
        return 'Payment';
      case STEPS.CONFIRMED:
        return 'Booking Confirmed';
      default:
        return 'Online Consultation';
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case STEPS.SERVICE_SELECTION:
        return (
          <ServiceSelectionStep
            onServiceSelect={handleServiceSelect}
            onBack={() => navigation.goBack()}
          />
        );
      case STEPS.SLOT_SELECTION:
        return (
          <ConsultantSlotSelectionStep
            service={bookingData.service}
            designation={bookingData.designation}
            organizationId={DEFAULT_ORGANIZATION_ID}
            patientId={userData?.user?._id}
            onSlotSelect={handleSlotSelect}
            onBack={() => setCurrentStep(STEPS.SERVICE_SELECTION)}
          />
        );
      case STEPS.PAYMENT:
        return (
          <PaymentStep
            bookingData={bookingData}
            userData={userData}
            organizationId={DEFAULT_ORGANIZATION_ID}
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentSkip={handlePaymentSkip}
            onBack={() => setCurrentStep(STEPS.SLOT_SELECTION)}
          />
        );
      case STEPS.CONFIRMED:
        return (
          <BookingConfirmedStep
            bookingData={bookingData}
            userData={userData}
            onBackToHome={handleBackToHome}
          />
        );
      default:
        return null;
    }
  };

  return (
    <GradientLayout>
      <View style={styles.container}>
        {currentStep !== STEPS.CONFIRMED && (
          <ScreenHeader
            title={getStepTitle()}
            onBackPress={handleBackPress}
            showBackButton={currentStep !== STEPS.PAYMENT}
          />
        )}
        <View style={styles.content}>{renderStep()}</View>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
});

export default OnlineBookingFlow;
