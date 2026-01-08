import React, { useState, useEffect } from 'react';
import { View, Alert } from 'react-native';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import PublicRazorpayPayment from './PublicRazorpayPayment';
import RazorLoader from '../ui-molecules/RazorLoader';
import { createAppointment } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PaymentProcessingScreen = ({ navigation, route }) => {
  const { amount, patientDetails, sessionType, selectedSlot, centerDetails, consultant, serviceId, isNewUser } =
    route.params || {};

  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);
  const [patientId, setPatientId] = useState(null);
  const [isLoadingPatient, setIsLoadingPatient] = useState(true);

  useEffect(() => {
    getUserData()
      .then((userData) => {
        setPatientId(userData.user._id);
        setIsLoadingPatient(false);
      })
      .catch((error) => {
        console.error('Error getting user data:', error);
        setIsLoadingPatient(false);
      });
  }, []);

  const handlePaymentSuccess = async (paymentId) => {
    if (paymentCompleted) {
      return;
    }

    setPaymentCompleted(true);
    setIsProcessing(true);

    try {
      const userDataString = await AsyncStorage.getItem('userData');
      const userData = JSON.parse(userDataString);

      const appointmentInput = {
        patient: userData.user._id,
        medium: sessionType === 'in-person' ? 'IN_PERSON' : 'ONLINE',
        center: centerDetails._id,
        consultant: consultant?.id || null,
        treatment: serviceId,
        notes: '',
        category: 'WEBSITE',
        status: 'PRE_PAID',
        visitType: isNewUser ? 'FIRST_VISIT' : 'FOLLOW_UP',
        event: {
          startTime: new Date(selectedSlot.startTime).getTime(),
          endTime: new Date(selectedSlot.endTime).getTime(),
        },
      };

      await createAppointment(appointmentInput);

      // Navigate to success screen
      navigation.navigate('PaymentSuccess', {
        patientDetails,
        centerDetails,
        selectedSlot,
        amount,
      });
    } catch (error) {
      console.error('Error creating appointment:', error);
      Alert.alert(
        'Payment Successful',
        'Payment was successful but there was an issue creating the appointment. Please contact support.',
        [
          {
            text: 'OK',
            onPress: () => navigation.navigate('MainTabs'),
          },
        ],
      );
    }
  };

  const handlePaymentFailure = (error) => {
    setIsProcessing(false);

    const errorMsg =
      typeof error === 'string'
        ? error
        : error?.description || error?.message || 'Payment process failed';

    Alert.alert('Payment Failed', errorMsg, [
      {
        text: 'Retry',
        onPress: () => {
          setPaymentCompleted(false);
          setIsProcessing(false);
        },
      },
      {
        text: 'Cancel',
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  const getUserData = async () => {
    const userDataString = await AsyncStorage.getItem('userData');
    return JSON.parse(userDataString);
  };

  if (isLoadingPatient) {
    return (
      <GradientLayout>
        <ScreenHeader title="Loading" />
        <View style={[twStyles.container, twStyles.center, { flex: 1 }]}>
          <RazorLoader message="Loading patient information..." />
        </View>
      </GradientLayout>
    );
  }

  if (isProcessing) {
    return (
      <GradientLayout>
        <ScreenHeader title="Creating Appointment" />
        <View style={[twStyles.container, twStyles.center, { flex: 1 }]}>
          <RazorLoader message="Creating your appointment..." />
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <ScreenHeader title="Payment Gateway" />
      <PublicRazorpayPayment
        amount={amount}
        patientDetails={patientDetails}
        patientId={patientId}
        centerId={centerDetails._id}
        centerName={centerDetails.name}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentFailure={handlePaymentFailure}
      />
    </GradientLayout>
  );
};

export default PaymentProcessingScreen;
