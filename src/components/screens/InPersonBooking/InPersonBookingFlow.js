import React, { useState } from 'react';
import { View, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H2Text } from '../../ui-atoms/Typography';
import { colors } from '../../../theme/colors';
import InPersonSessionDetailsStep from './InPersonSessionDetailsStep';
import InPersonSlotSelectionStep from './InPersonSlotSelectionStep';
import InPersonConfirmationStep from './InPersonConfirmationStep';
import InPersonPaymentStep from './InPersonPaymentStep';
import InPersonBookingConfirmedStep from './InPersonBookingConfirmedStep';

const STEPS = {
  SESSION_DETAILS: 'SESSION_DETAILS',
  SLOT_SELECTION: 'SLOT_SELECTION',
  CONFIRMATION: 'CONFIRMATION',
  PAYMENT: 'PAYMENT',
  CONFIRMED: 'CONFIRMED',
};

const STEP_TITLES = {
  [STEPS.SESSION_DETAILS]: 'Book In-Person Session',
  [STEPS.SLOT_SELECTION]: 'Slot Availability',
  [STEPS.CONFIRMATION]: 'Confirm Booking',
  [STEPS.PAYMENT]: 'Payment',
  [STEPS.CONFIRMED]: 'Booking Confirmed',
};

const InPersonBookingFlow = ({ navigation, route }) => {
  const { patientId, organizationId } = route.params || {};

  const [currentStep, setCurrentStep] = useState(STEPS.SESSION_DETAILS);
  const [bookingData, setBookingData] = useState({
    patientId,
    organizationId,
    centerId: null,
    centerName: null,
    centerAddress: null,
    centerPhone: null,
    centerLocation: null,
    serviceId: null,
    serviceName: null,
    serviceDuration: null,
    servicePrice: null,
    designation: 'Physiotherapist',
    consultantId: null,
    consultantName: null,
    selectedDate: null,
    selectedTimeSlot: null,
    appointmentId: null,
  });

  const handleBack = () => {
    switch (currentStep) {
      case STEPS.SESSION_DETAILS:
        navigation.goBack();
        break;
      case STEPS.SLOT_SELECTION:
        setCurrentStep(STEPS.SESSION_DETAILS);
        break;
      case STEPS.CONFIRMATION:
        setCurrentStep(STEPS.SLOT_SELECTION);
        break;
      case STEPS.PAYMENT:
        setCurrentStep(STEPS.CONFIRMATION);
        break;
      case STEPS.CONFIRMED:
        // Don't allow going back from confirmed
        break;
      default:
        navigation.goBack();
    }
  };

  const handleSessionDetailsComplete = (data) => {
    setBookingData((prev) => ({
      ...prev,
      centerId: data.centerId,
      centerName: data.centerName,
      centerAddress: data.centerAddress ?? null,
      centerPhone: data.centerPhone ?? null,
      centerLocation: data.centerLocation ?? null,
      serviceId: data.serviceId,
      serviceName: data.serviceName,
      serviceDuration: data.serviceDuration,
      servicePrice: data.servicePrice,
      designation: data.designation,
      isNewUser: data.isNewUser,
    }));
    setCurrentStep(STEPS.SLOT_SELECTION);
  };

  const handleSlotSelect = (consultantId, consultantName, slot, selectedDate) => {
    setBookingData((prev) => ({
      ...prev,
      consultantId,
      consultantName,
      selectedTimeSlot: slot,
      selectedDate,
    }));
    setCurrentStep(STEPS.CONFIRMATION);
  };

  const handleProceedToPayment = () => {
    setCurrentStep(STEPS.PAYMENT);
  };

  const handleBookingConfirmed = (appointmentId) => {
    setBookingData((prev) => ({
      ...prev,
      appointmentId,
    }));
    setCurrentStep(STEPS.CONFIRMED);
  };

  const handleDone = () => {
    // Temporarily disable feedback flow and go back to home
    navigation.navigate('MainTabs', { screen: 'Home' });
  };

  const renderStep = () => {
    switch (currentStep) {
      case STEPS.SESSION_DETAILS:
        return (
          <InPersonSessionDetailsStep
            patientId={patientId}
            organizationId={organizationId}
            onContinue={handleSessionDetailsComplete}
            onBack={handleBack}
          />
        );
      case STEPS.SLOT_SELECTION:
        return (
          <InPersonSlotSelectionStep
            centerId={bookingData.centerId}
            serviceDuration={bookingData.serviceDuration}
            designation={bookingData.designation}
            patientId={bookingData.patientId}
            onSlotSelect={handleSlotSelect}
            onBack={handleBack}
          />
        );
      case STEPS.CONFIRMATION:
        return (
          <InPersonConfirmationStep
            bookingData={bookingData}
            onConfirm={handleBookingConfirmed}
            onProceedToPayment={handleProceedToPayment}
            onBack={handleBack}
          />
        );
      case STEPS.PAYMENT:
        return (
          <InPersonPaymentStep
            bookingData={bookingData}
            onPaymentSuccess={handleBookingConfirmed}
            onBack={handleBack}
          />
        );
      case STEPS.CONFIRMED:
        return (
          <InPersonBookingConfirmedStep
            bookingData={bookingData}
            onDone={handleDone}
          />
        );
      default:
        return null;
    }
  };

  const showBackButton = currentStep !== STEPS.CONFIRMED;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {showBackButton ? (
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color={colors.primary} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backButton} />
        )}
        <H2Text style={styles.headerTitle}>{STEP_TITLES[currentStep]}</H2Text>
        <View style={styles.backButton} />
      </View>

      {/* Content */}
      <View style={styles.content}>{renderStep()}</View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    textAlign: 'center',
  },
  content: {
    flex: 1,
  },
});

export default InPersonBookingFlow;
