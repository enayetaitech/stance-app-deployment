import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Alert, Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { executeMutation } from '../../utils/network';
import RazorLoader from '../ui-molecules/RazorLoader';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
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
  onPaymentSuccess,
  onPaymentFailure,
  patientDetails,
  patientId,
  centerId,
  centerName,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [paymentProcessed, setPaymentProcessed] = useState(false);
  const [loaderMessage, setLoaderMessage] = useState(null);
  const [paymentUrl, setPaymentUrl] = useState(null);
  const [currentOrderData, setCurrentOrderData] = useState(null);

  const pollingIntervalRef = useRef(null);
  const maxPollAttempts = 200; // 10 minutes
  const pollAttemptsRef = useRef(0);
  const isPollingRef = useRef(false);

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

  const getPackageIdForCenter = (centerName) => {
    const name = centerName?.toLowerCase() || '';

    if (name.includes('indiranagar')) {
      return '68d64545bd448a9f282aa3b3';
    }
    if (name.includes('whitefield')) {
      return '68da370d862df251a77c3b0c';
    }
    if (name.includes('hsr')) {
      return '68da3760862df251a77c3b2e';
    }
    return '68d64545bd448a9f282aa3b3';
  };

  const pollPaymentStatus = useCallback(
    async (orderDbId) => {
      if (isPollingRef.current) {
        console.log('🔄 Polling already in progress');
        return;
      }

      console.log('🔍 Starting payment status polling for order:', orderDbId);
      isPollingRef.current = true;

      // First check immediately
      try {
        setLoaderMessage('Completing your Payment...');

        const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });

        console.log('📊 Initial status check response:', data);

        if (data?.updateOrder?.status === 'PAID') {
          console.log('✅ Payment successful on first check!');
          isPollingRef.current = false;
          setPaymentProcessed(true);
          onPaymentSuccess(data.updateOrder.payment?.razorpayPaymentId || 'payment_success');
          return;
        } else if (data?.updateOrder?.status === 'ATTEMPTED') {
          console.log('❌ Payment failed on first check');
          isPollingRef.current = false;
          setPaymentProcessed(true);
          onPaymentFailure('Payment failed');
          return;
        }
      } catch (error) {
        console.error('❌ Initial status check failed:', error);
        // Check if error indicates payment is already processed
        if (
          error.message &&
          (error.message.includes('Invoice is already paid') ||
            error.message.includes('already paid'))
        ) {
          console.log('✅ Payment already processed, success!');
          isPollingRef.current = false;
          setPaymentProcessed(true);
          onPaymentSuccess('payment_success');
          return;
        }
      }

      pollAttemptsRef.current = 0;

      pollingIntervalRef.current = setInterval(async () => {
        try {
          pollAttemptsRef.current += 1;
          console.log(`🔄 Polling attempt ${pollAttemptsRef.current}/${maxPollAttempts}`);

          if (pollAttemptsRef.current > maxPollAttempts) {
            console.log('⏰ Polling timeout reached');
            clearPollingInterval();
            onPaymentFailure('Payment timeout - no response after 10 minutes');
            return;
          }

          const data = await executeMutation(UPDATE_ORDER_MUTATION, { orderId: orderDbId });

          if (data?.updateOrder?.status === 'PAID') {
            console.log('✅ Payment successful during polling!');
            clearPollingInterval();
            setPaymentProcessed(true);
            onPaymentSuccess(data.updateOrder.payment?.razorpayPaymentId || 'payment_success');
          } else if (data?.updateOrder?.status === 'ATTEMPTED') {
            console.log('❌ Payment failed during polling');
            clearPollingInterval();
            setPaymentProcessed(true);
            onPaymentFailure('Payment failed');
          }
        } catch (error) {
          console.error('❌ Polling error:', error);
          // Check if error indicates payment is already processed
          if (
            error.message &&
            (error.message.includes('Invoice is already paid') ||
              error.message.includes('already paid'))
          ) {
            console.log('✅ Payment confirmed via error message!');
            clearPollingInterval();
            setPaymentProcessed(true);
            onPaymentSuccess('payment_success');
            return;
          }
        }
      }, 3000);
    },
    [onPaymentSuccess, onPaymentFailure, clearPollingInterval],
  );

  const createOrder = async () => {
    try {
      // Validate required fields
      if (!patientId) {
        console.error('❌ Patient ID is required but not provided');
        throw new Error('Patient ID is required for order creation');
      }

      if (!centerId) {
        console.error('❌ Center ID is required but not provided');
        throw new Error('Center ID is required for order creation');
      }

      const tokenPackageId = getPackageIdForCenter(centerName);

      console.log('🏥 CENTER INFO:', centerId, centerName);
      console.log('📦 PACKAGE INFO:', tokenPackageId);

      const orderInput = {
        amount: amount,
        currency: 'INR',
        center: centerId,
        patient: patientId,
        type: 'ADVANCE',
        packageId: tokenPackageId,
      };

      console.log('📝 ORDER INPUT:', orderInput);

      const data = await executeMutation(CREATE_ORDER_MUTATION, {
        input: orderInput,
      });

      console.log('✅ ORDER CREATED:', data);

      return {
        razorpayOrderId: data.createOrder.razorpayOrderId,
        orderDbId: data.createOrder._id,
      };
    } catch (error) {
      console.error('❌ ORDER CREATION FAILED:', error);
      onPaymentFailure('Failed to create payment order.');
      return null;
    }
  };

  const initiatePayment = useCallback(async () => {
    setIsLoading(true);
    const orderData = await createOrder();
    if (!orderData) {
      onPaymentFailure('Order creation failed');
      setIsLoading(false);
      return;
    }

    console.log('🚀 ORDER CREATED:', orderData);

    // Create Razorpay payment URL for WebView
    const razorpayKey = 'rzp_test_sjeJw8GuKoKcV3';

    console.log('🔑 Using Razorpay key:', razorpayKey);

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

    // Create HTML for Razorpay payment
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
    setCurrentOrderData(orderData);
    setIsLoading(false);

    // Don't start polling immediately - wait for user interaction
    // pollPaymentStatus will be called when payment gateway opens
  }, [amount, patientDetails, onPaymentFailure, pollPaymentStatus]);

  const handleWebViewMessage = (event) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      console.log('💳 WebView message:', message);

      switch (message.type) {
        case 'payment_success':
          console.log('💳 Payment success from WebView');
          // Start polling now that payment was attempted
          if (!isPollingRef.current && currentOrderData) {
            pollPaymentStatus(currentOrderData.orderDbId);
          }
          break;
        case 'payment_failed':
          console.log('💥 Payment failed from WebView');
          clearPollingInterval();
          setPaymentProcessed(true);
          onPaymentFailure(message.data?.description || 'Payment failed');
          break;
        case 'payment_cancelled':
          console.log('❌ Payment cancelled from WebView');
          clearPollingInterval();
          setPaymentProcessed(true);
          onPaymentFailure('Payment cancelled by user');
          break;
      }
    } catch (error) {
      console.error('Error parsing WebView message:', error);
    }
  };

  useEffect(() => {
    if (!paymentProcessed) {
      initiatePayment();
    }
  }, [initiatePayment, paymentProcessed]);

  if (paymentProcessed || loaderMessage) {
    return (
      <View style={[twStyles.container, twStyles.center]}>
        <RazorLoader message={loaderMessage || 'Processing...'} />
      </View>
    );
  }

  if (paymentUrl) {
    return (
      <WebView
        source={{ uri: paymentUrl }}
        onMessage={handleWebViewMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        onLoad={() => {
          console.log('🌐 WebView loaded successfully');
          // Start polling after 10 seconds as fallback
          setTimeout(() => {
            if (!isPollingRef.current && currentOrderData) {
              console.log('🔄 Starting fallback polling after 10 seconds');
              pollPaymentStatus(currentOrderData.orderDbId);
            }
          }, 10000);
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

  return (
    <View style={[twStyles.container, twStyles.center]}>
      <RazorLoader message="Initializing payment..." />
    </View>
  );
};

export default PublicRazorpayPayment;
