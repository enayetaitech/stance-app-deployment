import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { executeMutation } from '../../utils/network';
import RazorLoader from '../ui-molecules/RazorLoader';
import { twStyles } from '../../theme/utils';

const CREATE_ORDER_MUTATION = `
  mutation CreateOrder($input: CreateOrderInput!) {
    createOrder(input: $input) {
      _id
      razorpayOrderId
    }
  }
`;

const UPDATE_ORDER_MUTATION = `
  mutation UpdateOrder($orderId: ObjectID!) {
    updateOrder(orderId: $orderId) {
      _id
      status
      razorpayOrderId
      payment {
        razorpayPaymentId
      }
    }
  }
`;

const PublicRazorpayPayment = ({
  amount,
  serviceFullPrice,
  onPaymentSuccess,
  onPaymentFailure,
  patientDetails,
  patientId,
  centerId,
  centerName,
  appointmentId,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [loaderMessage, setLoaderMessage] = useState(null);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [currentOrderData, setCurrentOrderData] = useState(null);

  const pollingIntervalRef = useRef(null);
  const maxPollAttempts = 200;
  const pollAttemptsRef = useRef(0);
  const isPollingRef = useRef(false);

  const isFullPayment = amount >= (serviceFullPrice || 0);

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

  const handlePaymentFailure = (errorMessage) => {
    setIsProcessingPayment(false);
    setPaymentUrl(null);
    setLoaderMessage(null);
    onPaymentFailure(errorMessage);
  };

  const pollPaymentStatus = useCallback(
    async (orderDbId) => {
      if (isPollingRef.current) {
        console.log('🔄 Polling already in progress');
        return;
      }

      console.log('🔍 Starting payment status polling for order:', orderDbId);
      isPollingRef.current = true;
      setLoaderMessage('Completing your Payment...');

      // First check immediately
      try {
        const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });
        console.log('📊 Initial status check:', data);

        if (data?.updateOrder?.status === 'PAID') {
          console.log('✅ Payment successful on first check!');
          isPollingRef.current = false;
          onPaymentSuccess();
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
          onPaymentSuccess();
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
            handlePaymentFailure('Payment timeout - no response after 10 minutes');
            return;
          }

          const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });

          if (data?.updateOrder?.status === 'PAID') {
            console.log('✅ Payment successful during polling!');
            clearPollingInterval();
            onPaymentSuccess();
          } else if (data?.updateOrder?.status === 'ATTEMPTED') {
            clearPollingInterval();
            handlePaymentFailure('Payment failed');
          }
        } catch (error) {
          console.error('❌ Polling error:', error);
          if (error.message?.includes('already paid')) {
            clearPollingInterval();
            onPaymentSuccess();
          }
        }
      }, 3000);
    },
    [onPaymentSuccess, clearPollingInterval],
  );

  const createOrder = async () => {
    try {
      if (!patientId) throw new Error('Patient ID is required for order creation');
      if (!centerId) throw new Error('Center ID is required for order creation');

      const orderInput = {
        amount: amount,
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

  const initiatePayment = useCallback(async () => {
    setIsLoading(true);

    try {
      const orderData = await createOrder();
      if (!orderData) throw new Error('Failed to create order');

      setCurrentOrderData(orderData);

      const razorpayKey = 'rzp_test_sjeJw8GuKoKcV3';

      const paymentData = {
        key: razorpayKey,
        amount: amount * 100,
        currency: 'INR',
        name: 'Stance Health',
        description: 'Appointment Booking',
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
      setIsLoading(false);
      setIsProcessingPayment(true);
    } catch (error) {
      setIsLoading(false);
      const errorMsg = error?.message || 'Failed to initiate payment. Please try again.';
      Alert.alert('Error', errorMsg, [
        { text: 'OK', onPress: () => onPaymentFailure(errorMsg) },
      ]);
    }
  }, [amount, patientDetails, onPaymentFailure]);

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

  useEffect(() => {
    initiatePayment();
  }, []);

  // Render WebView first (must come before loaderMessage check so Razorpay stays visible)
  if (paymentUrl && isProcessingPayment) {
    return (
      <WebView
        source={{ uri: paymentUrl }}
        onMessage={handleWebViewMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        onLoad={() => {
          console.log('📱 Razorpay WebView loaded');
        }}
        onError={(error) => {
          console.error('❌ WebView error:', error);
        }}
        renderLoading={() => (
          <View style={[twStyles.container, twStyles.center]}>
            <RazorLoader message="Loading payment gateway..." />
          </View>
        )}
      />
    );
  }

  // Render processing state (after payment completes, during polling)
  if (loaderMessage) {
    return (
      <View style={[twStyles.container, twStyles.center]}>
        <RazorLoader message={loaderMessage} />
      </View>
    );
  }

  return (
    <View style={[twStyles.container, twStyles.center]}>
      <RazorLoader message="Initializing payment..." />
    </View>
  );
};

export default PublicRazorpayPayment;
