import React, { useState, useEffect, useRef } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { PrimaryButton, TextButton } from '../ui-atoms/Buttons';
import { H2Text, BodyText, SmallText, H1Text } from '../ui-atoms/Typography';
import { OTPInput } from '../ui-atoms/Inputs';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { verifyOTP, sendOTP, verifyPhoneOTP, sendPhoneOTP } from '../../utils/network';
import { useRoute, useNavigation } from '@react-navigation/native';
import { twStyles } from '../../theme/utils';
import { fonts } from '../../theme/fonts';
import { Ionicons } from '@expo/vector-icons';

const OTPScreen = ({ onBack, onSubmit }) => {
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(45);
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState(null);
  const [error, setError] = useState(null);
  const otpInputRef = useRef(null);
  const navigation = useNavigation();

  // Get email/phone from route params using React Navigation v6
  const route = useRoute();
  const email = route.params?.email;
  const phone = route.params?.phone;
  const isPhoneOTP = route.params?.isPhoneOTP || false;
  const isExistingUser = route.params?.isExistingUser || false;
  const isCrossOrg = route.params?.isCrossOrg || false;

  // Get initial token when component mounts
  useEffect(() => {
    if (!email && !phone) {
      setError('Invalid email or phone');
      return;
    }
    getInitialToken();
  }, [email, phone]);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const getInitialToken = async () => {
    if (!email && !phone) return;

    try {
      setIsLoading(true);
      setError(null);
      // Get the token from route params instead of making another API call
      const token = route.params?.token;
      if (!token) {
        setError('OTP token not found. Please try again.');
        return;
      }
      setToken(token);
    } catch (error) {
      console.log('Error getting initial token:', error);
      setError('Failed to initialize OTP verification. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email && !phone) return;

    try {
      setIsLoading(true);
      setError(null);
      let response;
      if (isPhoneOTP) {
        console.log('Resending OTP to phone:', phone);
        response = await sendPhoneOTP(phone);
        setToken(response.sendOTP);
      } else {
        console.log('Resending OTP to email:', email);
        response = await sendOTP(email);
        setToken(response.sendEmailOTP);
      }
      console.log('Resend OTP Response:', response);
      setOtpCode('');
      setCountdown(45);
    } catch (error) {
      console.log('Error resending OTP:', error);
      setError('Failed to resend OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!email && !phone) {
      Alert.alert('Error', 'Invalid email or phone');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'OTP token not found. Please try again.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      let response;
      let session;

      if (isPhoneOTP) {
        response = await verifyPhoneOTP(phone, otpCode, token);
        session = response.verifyOTP;
      } else {
        response = await verifyOTP(email, otpCode, token);
        session = response.verifyEmailOTP;
      }

      // Store user data and tokens
      await AsyncStorage.setItem('userData', JSON.stringify(session));
      await AsyncStorage.setItem('token', session.token);
      await AsyncStorage.setItem('refreshToken', session.refreshToken);

      // Handle centers/organization defensively for manually created users
      const centers = session.user?.profileData?.centers || [];
      const organizationId = session.user?.profileData?.organization?._id || null;

      if (centers.length > 0 && centers[0]?._id) {
        await AsyncStorage.setItem('centerId', centers[0]._id);
      }
      if (organizationId) {
        await AsyncStorage.setItem('organizationId', organizationId);
      }

      if (onSubmit) {
        onSubmit(session);
      }

      // Navigate based on user status
      if (isExistingUser) {
        // Existing user - go to main tabs
        navigation.navigate('MainTabs');
      } else {
        // New user or incomplete profile - go to user details
        navigation.navigate('UserDetails');
      }
    } catch (error) {
      console.log('Error verifying OTP:', error);
      console.log('Error details:', {
        message: error.message,
        networkError: error.networkError,
        graphQLErrors: error.graphQLErrors,
      });
      setError('Invalid OTP. Please try again.');
      // Clear OTP input on error
      setOtpCode('');
      otpInputRef.current?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader title="OTP Verification" onBack={() => navigation.navigate('Login')} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={Platform.OS === 'ios'}
        style={[twStyles.container, { flex: 1 }]}
      >
        <ScrollView
          contentContainerStyle={twStyles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[twStyles['flex-1']]}>
            <H1Text style={[twStyles['mr-60']]}>
              {isPhoneOTP ? 'We have just sent you an SMS' : 'We have just sent you an email'}
            </H1Text>
            <SmallText style={[twStyles['mt-10'], twStyles['mb-40'], { opacity: 0.8 }]}>
              Enter the security code we just sent you on
              <BodyText> {'\n' + (isPhoneOTP ? phone : email || 'your email address')}</BodyText>
            </SmallText>

            <OTPInput ref={otpInputRef} value={otpCode} onChangeText={setOtpCode} />

            <View style={[twStyles['items-center'], twStyles['mb-16'], twStyles['mt-16']]}>
              <SmallText style={[{ opacity: 0.8, fontFamily: fonts.dmSans.medium }]}>
                Didn't receive the code?{' '}
                {countdown > 0 ? (
                  <SmallText style={[{ opacity: 0.6 }]}>Resend in {countdown}s</SmallText>
                ) : (
                  <TextButton title="Resend" onPress={handleResend} disabled={isLoading} />
                )}
              </SmallText>
            </View>

            {error && (
              <View style={[twStyles.row, twStyles['mt-16']]}>
                <Ionicons name="alert-circle" size={24} color="red" />
                <BodyText style={[twStyles['text-danger'], twStyles['ml-4']]}>{error}</BodyText>
              </View>
            )}
          </View>
        </ScrollView>

        <View style={[twStyles['w-full'], { padding: 20 }]}>
          <PrimaryButton
            title={isLoading ? 'Checking OTP...' : 'Proceed to fill details'}
            onPress={handleSubmit}
            disabled={otpCode.length !== 6 || isLoading || !token}
          />
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

export default OTPScreen;
