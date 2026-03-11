import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { H2Text, H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';
import { executeQuery, executeMutation } from '../../../utils/network';
import {
  CREATE_ORDER_MUTATION,
  UPDATE_ORDER_MUTATION,
  CREATE_APPOINTMENT_MUTATION,
  SEND_APPOINTMENT_EMAIL_MUTATION,
  GET_USER,
} from '../../../utils/queries';
import RazorLoader from '../../ui-molecules/RazorLoader';

const InPersonPaymentStep = ({ bookingData, onPaymentSuccess, onBack }) => {
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [currentOrderData, setCurrentOrderData] = useState(null);
  const [loaderMessage, setLoaderMessage] = useState(null);
  const [patientData, setPatientData] = useState(null);

  const pollingIntervalRef = useRef(null);
  const pollAttemptsRef = useRef(0);
  const isPollingRef = useRef(false);
  const maxPollAttempts = 200;

  const price = bookingData.servicePrice || 0;
  const serviceFullPrice = bookingData.serviceFullPrice || bookingData.servicePrice || 0;
  const isFullPayment = price >= serviceFullPrice;

  const appointmentIdRef = useRef(null);

  useEffect(() => {
    loadPatientData();
    return () => clearPollingInterval();
  }, []);

  const loadPatientData = async () => {
    try {
      if (bookingData.patientId) {
        const result = await executeQuery(GET_USER, { userId: bookingData.patientId });
        if (result?.user) {
          setPatientData(result.user);
        }
      }
    } catch (err) {
      console.error('Error loading patient data:', err);
    }
  };

  const clearPollingInterval = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
    }
    isPollingRef.current = false;
  }, []);

  const getPackageIdForCenter = (name) => {
    const centerLower = name?.toLowerCase() || '';
    if (centerLower.includes('indiranagar')) return '68d64545bd448a9f282aa3b3';
    if (centerLower.includes('whitefield')) return '68da370d862df251a77c3b0c';
    if (centerLower.includes('hsr')) return '68da3760862df251a77c3b2e';
    return '68d64545bd448a9f282aa3b3';
  };

  const getPatientDetails = () => ({
    name: patientData?.profileData
      ? `${patientData.profileData.firstName || ''} ${patientData.profileData.lastName || ''}`.trim()
      : '',
    email: patientData?.email || '',
    phone: patientData?.phone || '',
  });

  const createAppointment = async () => {
    try {
      setLoaderMessage('Creating your appointment...');

      const token = await AsyncStorage.getItem('authToken');
      const startTimeDate = new Date(bookingData.selectedTimeSlot.startTimeRaw);
      const endTimeDate = new Date(bookingData.selectedTimeSlot.endTimeRaw);

      const appointmentInput = {
        patient: bookingData.patientId,
        consultant: bookingData.consultantId || null,
        treatment: bookingData.serviceId,
        medium: 'IN_PERSON',
        notes: '',
        center: bookingData.centerId,
        category: 'WEBSITE',
        status: 'BOOKED',
        visitType: 'FIRST_VISIT',
        event: {
          startTime: startTimeDate.getTime(),
          endTime: endTimeDate.getTime(),
        },
      };

      const result = await executeMutation(
        CREATE_APPOINTMENT_MUTATION,
        { input: appointmentInput },
        { token },
      );

      if (result?.createAppointment?._id) {
        const appointmentId = result.createAppointment._id;
        const patientDetails = getPatientDetails();

        // Send confirmation email (non-blocking)
        if (patientDetails.email) {
          const timeSlot = bookingData.selectedTimeSlot;
          try {
            await executeMutation(
              SEND_APPOINTMENT_EMAIL_MUTATION,
              {
                input: {
                  email: patientDetails.email,
                  patientName: patientDetails.name || 'Patient',
                  date: bookingData.selectedDate,
                  time: timeSlot.displayTime,
                  centerName: bookingData.centerName || 'Stance Health',
                  centerAddress: bookingData.centerAddress || '',
                  centerPhone: bookingData.centerPhone || '',
                  treatmentName: bookingData.serviceName || 'In Person Consultation',
                  amount: price || 0,
                  centerLocation: bookingData.centerLocation || '',
                  startDateTime: timeSlot.startTimeRaw,
                  endDateTime: timeSlot.endTimeRaw,
                  isOnlineAssessment: false,
                  meetingLink: '',
                },
              },
              { token },
            );
          } catch (emailErr) {
            console.error('Error sending confirmation email:', emailErr);
          }
        }

        return appointmentId;
      } else {
        throw new Error('Failed to create appointment');
      }
    } catch (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }
  };

  const pollPaymentStatus = useCallback(
    async (orderDbId) => {
      if (isPollingRef.current) return;

      isPollingRef.current = true;
      setLoaderMessage('Completing your payment...');

      // Check immediately
      try {
        const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });

        if (data?.updateOrder?.status === 'PAID') {
          isPollingRef.current = false;
          onPaymentSuccess(appointmentIdRef.current);
          return;
        } else if (data?.updateOrder?.status === 'ATTEMPTED') {
          isPollingRef.current = false;
          handlePaymentFailure('Payment failed');
          return;
        }
      } catch (error) {
        if (error.message?.includes('already paid')) {
          isPollingRef.current = false;
          onPaymentSuccess(appointmentIdRef.current);
          return;
        }
      }

      // Start polling
      pollAttemptsRef.current = 0;
      pollingIntervalRef.current = setInterval(async () => {
        try {
          pollAttemptsRef.current += 1;

          if (pollAttemptsRef.current > maxPollAttempts) {
            clearPollingInterval();
            handlePaymentFailure('Payment timeout');
            return;
          }

          const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });

          if (data?.updateOrder?.status === 'PAID') {
            clearPollingInterval();
            onPaymentSuccess(appointmentIdRef.current);
          } else if (data?.updateOrder?.status === 'ATTEMPTED') {
            clearPollingInterval();
            handlePaymentFailure('Payment failed');
          }
        } catch (error) {
          if (error.message?.includes('already paid')) {
            clearPollingInterval();
            onPaymentSuccess(appointmentIdRef.current);
          }
        }
      }, 3000);
    },
    [onPaymentSuccess, clearPollingInterval],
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
        center: bookingData.centerId,
        patient: bookingData.patientId,
      };

      if (isFullPayment && appointmentId) {
        orderInput.type = 'INVOICE';
        orderInput.appointment = appointmentId;
      } else {
        orderInput.type = 'ADVANCE';
        orderInput.packageId = getPackageIdForCenter(bookingData.centerName);
      }

      const data = await executeMutation(CREATE_ORDER_MUTATION, { input: orderInput });

      return {
        razorpayOrderId: data.createOrder.razorpayOrderId,
        orderDbId: data.createOrder._id,
      };
    } catch (error) {
      console.error('Order creation failed:', error);
      throw error;
    }
  };

  const initiatePayment = async () => {
    setIsCreatingOrder(true);

    try {
      // Step 1: Create appointment BEFORE payment (matching stance-booking flow)
      const appointmentId = await createAppointment();
      if (!appointmentId) {
        throw new Error('Failed to create appointment');
      }
      appointmentIdRef.current = appointmentId;
      setLoaderMessage(null);

      // Step 2: Create order with appointmentId for INVOICE, or packageId for ADVANCE
      const orderData = await createOrder(appointmentId);
      if (!orderData) {
        throw new Error('Failed to create order');
      }

      setCurrentOrderData(orderData);

      const patientDetails = getPatientDetails();
      const razorpayKey = 'rzp_test_sjeJw8GuKoKcV3';

      const paymentData = {
        key: razorpayKey,
        amount: price * 100,
        currency: 'INR',
        name: 'Stance Health',
        description: `In-Person Consultation - ${bookingData.serviceName}`,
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

  // Loading state during order creation
  if (isCreatingOrder) {
    return (
      <View style={styles.loadingContainer}>
        <RazorLoader message="Creating payment order..." />
      </View>
    );
  }

  // Payment WebView (must come before loaderMessage check so Razorpay stays visible)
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

  // Processing state (after payment completes, during polling)
  if (loaderMessage) {
    return (
      <View style={styles.loadingContainer}>
        <RazorLoader message={loaderMessage} />
      </View>
    );
  }

  // Payment summary view
  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.summaryCard}>
          <H3Text style={styles.summaryTitle}>Payment Summary</H3Text>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Service</BodyText>
            <BodyText style={[styles.summaryValue, styles.summaryService]}>
              {bookingData.serviceName}
            </BodyText>
          </View>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Duration</BodyText>
            <BodyText style={styles.summaryValue}>{bookingData.serviceDuration} minutes</BodyText>
          </View>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Date & Time</BodyText>
            <BodyText style={styles.summaryValue}>
              {bookingData.selectedDate}, {bookingData.selectedTimeSlot?.displayTime}
            </BodyText>
          </View>

          <View style={styles.summaryRow}>
            <BodyText style={styles.summaryLabel}>Location</BodyText>
            <View style={styles.locationBadge}>
              <Ionicons name="location-outline" size={14} color="#059669" />
              <SmallText style={styles.locationText}>{bookingData.centerName}</SmallText>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <H3Text style={styles.totalLabel}>Total Amount</H3Text>
            <H2Text style={styles.totalValue}>{'\u20B9'}{price}</H2Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={20} color="#3B82F6" />
          <SmallText style={styles.infoText}>
            Payment is required for first-time in-person consultations. Your appointment will be
            confirmed after successful payment.
          </SmallText>
        </View>
      </View>

      <View style={styles.footer}>
        <PrimaryButton title={`Pay \u20B9${price}`} onPress={initiatePayment} />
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
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  locationText: {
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

export default InPersonPaymentStep;
