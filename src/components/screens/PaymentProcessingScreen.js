import React, { useState, useEffect } from 'react';
import { View, Alert } from 'react-native';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import PublicRazorpayPayment from './PublicRazorpayPayment';
import RazorLoader from '../ui-molecules/RazorLoader';
import { executeMutation } from '../../utils/network';
import { CREATE_APPOINTMENT_MUTATION, UPDATE_PATIENT_MUTATION, SEND_APPOINTMENT_EMAIL_MUTATION } from '../../utils/queries';
import { twStyles } from '../../theme/utils';
import AsyncStorage from '@react-native-async-storage/async-storage';

const PaymentProcessingScreen = ({ navigation, route }) => {
  const { amount, serviceFullPrice, serviceName, patientDetails, sessionType, selectedSlot, centerDetails, consultant, serviceId, isNewUser } =
    route.params || {};

  const [patientId, setPatientId] = useState(null);
  const [isCreatingAppointment, setIsCreatingAppointment] = useState(true);
  const [appointmentId, setAppointmentId] = useState(null);

  useEffect(() => {
    initializePayment();
  }, []);

  const initializePayment = async () => {
    try {
      // Step 1: Get user data
      const userDataString = await AsyncStorage.getItem('userData');
      const userData = JSON.parse(userDataString);
      const pid = userData.user._id;
      setPatientId(pid);

      // Step 2: Create appointment BEFORE payment (matching stance-booking flow)
      const appointmentInput = {
        patient: pid,
        medium: sessionType === 'in-person' ? 'IN_PERSON' : 'ONLINE',
        center: centerDetails._id,
        consultant: consultant?.id || null,
        treatment: serviceId,
        notes: '',
        category: 'WEBSITE',
        status: 'BOOKED',
        visitType: isNewUser ? 'FIRST_VISIT' : 'FOLLOW_UP',
        event: {
          startTime: new Date(selectedSlot.startTime).getTime(),
          endTime: new Date(selectedSlot.endTime).getTime(),
        },
      };

      console.log('📅 Creating appointment before payment:', appointmentInput);

      const data = await executeMutation(CREATE_APPOINTMENT_MUTATION, { input: appointmentInput });
      const apptId = data?.createAppointment?._id;

      if (!apptId) {
        throw new Error('Failed to create appointment');
      }

      console.log('✅ Appointment created:', apptId);
      setAppointmentId(apptId);

      // Send confirmation email (fire-and-forget, matching repeat user flows)
      if (patientDetails?.email) {
        try {
          const isOnline = sessionType !== 'in-person';
          const startTime = new Date(selectedSlot.startTime);
          const endTime = new Date(selectedSlot.endTime);
          const formattedDate = startTime.toLocaleDateString('en-US', {
            weekday: 'short', month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata',
          });
          const formatTime = (d) => d.toLocaleTimeString('en-US', {
            hour: '2-digit', minute: '2-digit', hour12: true,
          });
          const displayTime = `${formatTime(startTime)} - ${formatTime(endTime)}`;

          const centerAddress = centerDetails?.address
            ? [centerDetails.address.street, centerDetails.address.city, centerDetails.address.state, centerDetails.address.zip]
                .filter(Boolean).join(', ')
            : isOnline ? 'Online' : '';

          await executeMutation(SEND_APPOINTMENT_EMAIL_MUTATION, {
            input: {
              email: patientDetails.email,
              patientName: patientDetails.name || 'Patient',
              date: formattedDate,
              time: displayTime,
              centerName: centerDetails?.name || 'Stance Health',
              centerAddress: centerAddress,
              centerPhone: centerDetails?.phone || '',
              treatmentName: serviceName || (isOnline ? 'Online Consultation' : 'In Person Consultation'),
              amount: amount || 0,
              centerLocation: centerDetails?.location || '',
              startDateTime: startTime.toISOString(),
              endDateTime: endTime.toISOString(),
              isOnlineAssessment: isOnline,
              meetingLink: '',
            },
          });
          console.log('✅ Confirmation email sent');
        } catch (emailErr) {
          console.error('❌ Error sending confirmation email:', emailErr);
        }
      }

      setIsCreatingAppointment(false);
    } catch (err) {
      console.error('❌ Error initializing payment:', err);
      const errorMsg = err?.message || 'Failed to initialize payment. Please try again.';
      Alert.alert('Error', errorMsg, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    }
  };

  const handlePaymentSuccess = async () => {
    // Update patient status from LEAD to ACTIVE after successful payment (matching stance-booking)
    if (patientId) {
      try {
        await executeMutation(UPDATE_PATIENT_MUTATION, {
          id: patientId,
          input: {
            status: 'ACTIVE',
          },
        }, { skipAuth: true });
        console.log('✅ Patient status updated to ACTIVE');
      } catch (err) {
        console.error('❌ Failed to update patient status:', err);
      }
    }

    // Mark user as repeat for future booking sessions
    try {
      await AsyncStorage.setItem('booking-user-type', 'repeat');
      console.log('✅ User type updated to repeat');
    } catch (e) {
      console.log('Error updating booking-user-type:', e);
    }

    navigation.navigate('PaymentSuccess', {
      patientDetails,
      centerDetails,
      selectedSlot,
      amount,
    });
  };

  const handlePaymentFailure = (error) => {
    const errorMsg =
      typeof error === 'string'
        ? error
        : error?.description || error?.message || 'Payment process failed';

    Alert.alert('Payment Failed', errorMsg, [
      {
        text: 'OK',
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  if (isCreatingAppointment) {
    return (
      <GradientLayout>
        <ScreenHeader title="Preparing Payment" />
        <View style={[twStyles.container, twStyles.center, { flex: 1 }]}>
          <RazorLoader message="Setting up your appointment..." />
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <ScreenHeader title="Payment Gateway" />
      <PublicRazorpayPayment
        amount={amount}
        serviceFullPrice={serviceFullPrice}
        patientDetails={patientDetails}
        patientId={patientId}
        centerId={centerDetails._id}
        centerName={centerDetails.name}
        appointmentId={appointmentId}
        onPaymentSuccess={handlePaymentSuccess}
        onPaymentFailure={handlePaymentFailure}
      />
    </GradientLayout>
  );
};

export default PaymentProcessingScreen;
