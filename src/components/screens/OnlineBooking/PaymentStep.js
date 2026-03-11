/* eslint-disable prettier/prettier */
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { H2Text, H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton, SecondaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';
import { executeMutation } from '../../../utils/network';
import {
  CREATE_ORDER_MUTATION,
  UPDATE_ORDER_MUTATION,
  CREATE_ONLINE_APPOINTMENT_MUTATION,
} from '../../../utils/queries';
import { SEND_APPOINTMENT_EMAIL_MUTATION, GET_CENTERS_QUERY } from '../../../utils/queries';
import { executeQuery } from '../../../utils/network';
import RazorLoader from '../../ui-molecules/RazorLoader';

const PaymentStep = ({
  bookingData,
  userData,
  organizationId,
  onPaymentSuccess,
  onPaymentSkip,
  onBack,
}) => {
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [currentOrderData, setCurrentOrderData] = useState(null);
  const [loaderMessage, setLoaderMessage] = useState(null);

  const pollingIntervalRef = useRef(null);
  const pollAttemptsRef = useRef(0);
  const isPollingRef = useRef(false);
  const maxPollAttempts = 200;

  const { service, slot, centerId, centerName, consultant } = bookingData;
  const price = service?.bookingAmount || service?.price || 0;
  const serviceFullPrice = service?.price || 0;
  const isFullPayment = price >= serviceFullPrice;

  const appointmentRef = useRef(null);

  const patientId = userData?.user?._id;
  const patientDetails = {
    name: `${userData?.user?.profileData?.firstName || ''} ${userData?.user?.profileData?.lastName || ''}`.trim(),
    email: userData?.user?.email || '',
    phone: userData?.user?.phone || '',
  };

  const clearPollingInterval = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    isPollingRef.current = false;
  }, []);

  useEffect(() => {
    return () => clearPollingInterval();
  }, [clearPollingInterval]);

  const getPackageIdForCenter = (name) => {
    const centerLower = name?.toLowerCase() || '';
    if (centerLower.includes('indiranagar')) return '68d64545bd448a9f282aa3b3';
    if (centerLower.includes('whitefield')) return '68da370d862df251a77c3b0c';
    if (centerLower.includes('hsr')) return '68da3760862df251a77c3b2e';
    return '68d64545bd448a9f282aa3b3';
  };

  const createAppointment = async (paymentId) => {
    try {
      setLoaderMessage('Creating your appointment...');

      const appointmentInput = {
        patient: patientId,
        consultant: consultant?.id,
        center: centerId,
        treatment: service?._id,
        medium: 'ONLINE',
        status: 'BOOKED',
        category: 'WEBSITE',
        visitType: bookingData.isNewUser ? 'FIRST_VISIT' : 'FOLLOW_UP',
        event: {
          startTime: slot.startTimeRaw,
          endTime: slot.endTimeRaw,
        },
      };

      console.log('📅 Creating appointment:', appointmentInput);

      const data = await executeMutation(CREATE_ONLINE_APPOINTMENT_MUTATION, {
        input: appointmentInput,
      });

      console.log('✅ Appointment created:', data);

      const appointment = data?.createAppointment;

      // Fire-and-forget confirmation email to patient (if email present)
      try {
        const patientEmail = patientDetails.email;
        if (appointment && patientEmail) {
          const timeSlot = slot;
          // Resolve center address/phone for email (online centers may still have contact info)
          let centerAddress = 'Online';
          let centerPhone = '';
          let centerLocation = '';
          if (centerId) {
            try {
              const centersData = await executeQuery(GET_CENTERS_QUERY, {}, { isPublicQuery: true });
              const center = centersData?.centers?.find((c) => String(c._id) === String(centerId));
              if (center) {
                if (center.address) {
                  centerAddress = [center.address.street, center.address.city, center.address.state, center.address.zip]
                    .filter(Boolean)
                    .join(', ') || 'Online';
                }
                centerPhone = center.phone || '';
                centerLocation = center.location || '';
              }
            } catch (e) {
              console.warn('Could not fetch center details for email:', e);
            }
          }
          await executeMutation(SEND_APPOINTMENT_EMAIL_MUTATION, {
            input: {
              email: patientEmail,
              patientName: patientDetails.name || 'Patient',
              date: bookingData.selectedDate || (timeSlot?.startTimeRaw
                ? new Date(timeSlot.startTimeRaw).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'Asia/Kolkata' })
                : ''),
              time: timeSlot.displayTime,
              centerName: centerName || 'Stance Online Services',
              centerAddress,
              centerPhone,
              treatmentName: service?.name || 'Online Consultation',
              amount: price || 0,
              centerLocation,
              startDateTime: timeSlot.startTimeRaw,
              endDateTime: timeSlot.endTimeRaw,
              isOnlineAssessment: true,
              meetingLink: appointment.meetingLink || '',
            },
          });
        }
      } catch (emailError) {
        console.error('❌ Error sending online appointment email:', emailError);
      }

      return appointment;
    } catch (error) {
      console.error('❌ Error creating appointment:', error);
      throw error;
    }
  };

  const pollPaymentStatus = useCallback(
    async (orderDbId) => {
      if (isPollingRef.current) {
        console.log('🔄 Polling already in progress');
        return;
      }

      console.log('🔍 Starting payment status polling for order:', orderDbId);
      isPollingRef.current = true;
      setLoaderMessage('Completing your payment...');

      // First check immediately
      try {
        const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });
        console.log('📊 Initial status check:', data);

        if (data?.updateOrder?.status === 'PAID') {
          console.log('✅ Payment successful on first check!');
          isPollingRef.current = false;
          onPaymentSuccess(appointmentRef.current);
          return;
        } else if (data?.updateOrder?.status === 'ATTEMPTED') {
          console.log('❌ Payment failed on first check');
          isPollingRef.current = false;
          handlePaymentFailure('Payment failed');
          return;
        }
      } catch (error) {
        console.error('❌ Initial status check failed:', error);
        if (error.message?.includes('already paid')) {
          isPollingRef.current = false;
          onPaymentSuccess(appointmentRef.current);
          return;
        }
      }

      // Start polling
      pollAttemptsRef.current = 0;
      pollingIntervalRef.current = setInterval(async () => {
        try {
          pollAttemptsRef.current += 1;
          console.log(`🔄 Polling attempt ${pollAttemptsRef.current}/${maxPollAttempts}`);

          if (pollAttemptsRef.current > maxPollAttempts) {
            clearPollingInterval();
            handlePaymentFailure('Payment timeout');
            return;
          }

          const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });

          if (data?.updateOrder?.status === 'PAID') {
            console.log('✅ Payment successful during polling!');
            clearPollingInterval();
            onPaymentSuccess(appointmentRef.current);
          } else if (data?.updateOrder?.status === 'ATTEMPTED') {
            clearPollingInterval();
            handlePaymentFailure('Payment failed');
          }
        } catch (error) {
          console.error('❌ Polling error:', error);
          if (error.message?.includes('already paid')) {
            clearPollingInterval();
            onPaymentSuccess(appointmentRef.current);
          }
        }
      }, 3000);
    },
    [onPaymentSuccess, clearPollingInterval]
  );

  const handlePaymentFailure = (errorMessage) => {
    setIsProcessingPayment(false);
    setPaymentUrl(null);
    setLoaderMessage(null);
    Alert.alert('Payment Failed', errorMessage, [
      { text: 'Retry', onPress: () => initiatePayment() },
      { text: 'Cancel', onPress: onBack },
    ]);
  };

  const createOrder = async (appointmentId) => {
    try {
      const orderInput = {
        amount: price,
        currency: 'INR',
        center: centerId,
        patient: patientId,
      };

      if (isFullPayment && appointmentId) {
        orderInput.type = 'INVOICE';
        orderInput.appointment = appointmentId;
      } else {
        orderInput.type = 'ADVANCE';
        orderInput.packageId = getPackageIdForCenter(centerName);
      }

      console.log('📝 Creating order:', orderInput);

      const data = await executeMutation(CREATE_ORDER_MUTATION, { input: orderInput });

      console.log('✅ Order created:', data);

      return {
        razorpayOrderId: data.createOrder.razorpayOrderId,
        orderDbId: data.createOrder._id,
      };
    } catch (error) {
      console.error('❌ Order creation failed:', error);
      throw error;
    }
  };

  const initiatePayment = async () => {
    setIsCreatingOrder(true);

    try {
      // Step 1: Create appointment BEFORE payment (matching stance-booking flow)
      const appointment = await createAppointment();
      if (!appointment?._id) {
        throw new Error('Failed to create appointment');
      }
      appointmentRef.current = appointment;
      setLoaderMessage(null);

      // Step 2: Create order with appointmentId for INVOICE, or packageId for ADVANCE
      const orderData = await createOrder(appointment._id);
      if (!orderData) {
        throw new Error('Failed to create order');
      }

      setCurrentOrderData(orderData);

      const razorpayKey = 'rzp_test_sjeJw8GuKoKcV3';

      const paymentData = {
        key: razorpayKey,
        amount: price * 100,
        currency: 'INR',
        name: 'Stance Health',
        description: `Online Consultation - ${service?.name}`,
        order_id: orderData.razorpayOrderId,
        prefill: {
          name: patientDetails.name,
          email: patientDetails.email,
          contact: patientDetails.phone,
        },
      };

      const paymentHtml = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
        </head>
        <body>
          <div style="display: flex; justify-content: center; align-items: center; height: 100vh; font-family: Arial, sans-serif;">
            <div style="text-align: center;">
              <h2>Initializing Payment...</h2>
              <p>Please wait while we redirect you to the payment gateway.</p>
            </div>
          </div>
          <script>
            const options = ${JSON.stringify(paymentData)};
            options.handler = function(response) {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'payment_success',
                data: response
              }));
            };
            options.modal = {
              ondismiss: function() {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'payment_cancelled'
                }));
              }
            };

            setTimeout(() => {
              const rzp = new Razorpay(options);
              rzp.on('payment.failed', function(response) {
                window.ReactNativeWebView.postMessage(JSON.stringify({
                  type: 'payment_failed',
                  data: response.error
                }));
              });
              rzp.open();
            }, 1000);
          </script>
        </body>
        </html>
      `;

      setPaymentUrl(`data:text/html;charset=utf-8,${encodeURIComponent(paymentHtml)}`);
      setIsCreatingOrder(false);
      setIsProcessingPayment(true);
    } catch (error) {
      setIsCreatingOrder(false);
      setLoaderMessage(null);
      const errorMsg = error?.message || 'Failed to initiate payment. Please try again.';
      Alert.alert('Error', errorMsg, [
        { text: 'OK', onPress: onBack },
      ]);
    }
  };

  const handleWebViewMessage = (event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      console.log('💳 WebView message:', message);

      switch (message.type) {
        case 'payment_success':
          if (!isPollingRef.current && currentOrderData) {
            pollPaymentStatus(currentOrderData.orderDbId);
          }
          break;
        case 'payment_failed':
          // Ignore if polling already started (payment_success was received)
          if (!isPollingRef.current) {
            clearPollingInterval();
            handlePaymentFailure(message.data?.description || 'Payment failed');
          }
          break;
        case 'payment_cancelled':
          // Ignore if polling already started (Razorpay modal auto-closes after success)
          if (!isPollingRef.current) {
            clearPollingInterval();
            handlePaymentFailure('Payment cancelled by user');
          }
          break;
      }
    } catch (error) {
      console.error('Error parsing WebView message:', error);
    }
  };

  // Render loading state during order creation
  if (isCreatingOrder) {
    return (
      <View style={styles.loadingContainer}>
        <RazorLoader message="Creating payment order..." />
      </View>
    );
  }

  // Render payment WebView (must come before loaderMessage check so Razorpay stays visible)
  if (paymentUrl && isProcessingPayment) {
    return (
      <View style={styles.webViewContainer}>
        <WebView
          source={{ uri: paymentUrl }}
          onMessage={handleWebViewMessage}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          onLoad={() => {
            console.log('📱 Razorpay WebView loaded');
          }}
          renderLoading={() => (
            <View style={styles.loadingContainer}>
              <RazorLoader message="Loading payment gateway..." />
            </View>
          )}
        />
      </View>
    );
  }

  // Render processing state (after payment completes, during polling)
  if (loaderMessage) {
    return (
      <View style={styles.loadingContainer}>
        <RazorLoader message={loaderMessage} />
      </View>
    );
  }

  // Render payment summary
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.summaryCard}>
          <H3Text style={styles.summaryTitle}>Booking Summary</H3Text>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Service</BodyText>
            <BodyText style={[styles.summaryValue, styles.summaryService]}>{service?.name}</BodyText>
          </View>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Duration</BodyText>
            <BodyText style={styles.summaryValue}>{service?.duration} minutes</BodyText>
          </View>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Date & Time</BodyText>
            <BodyText style={styles.summaryValue}>{slot?.displayTime}</BodyText>
          </View>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Session Type</BodyText>
            <View style={styles.onlineBadge}>
              <Ionicons name="desktop-outline" size={14} color="#059669" />
              <SmallText style={styles.onlineText}>Online</SmallText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <H3Text style={styles.totalLabel}>Total Amount</H3Text>
            <H2Text style={styles.totalValue}>₹{price}</H2Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={20} color="#3B82F6" />
          <SmallText style={styles.infoText}>
            You will receive a meeting link after successful payment. Please ensure you
            have a stable internet connection for your online consultation.
          </SmallText>
        </View>
      </View>

      <View style={styles.footer}>
        <PrimaryButton title={`Pay ₹${price}`} onPress={initiatePayment} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  webViewContainer: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 14,
    color: colors.secondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
    textAlign: 'right',
    flex: 1,
    marginLeft: 16,
  },
  summaryService: {
    maxWidth: '70%',
    flexShrink: 1,
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  onlineText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '500',
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 16,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 18,
    marginLeft: 8,
  },
  footer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    padding: 16,
    paddingBottom: 32,
  },
});

export default PaymentStep;
