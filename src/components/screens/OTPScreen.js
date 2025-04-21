import React, { useState, useEffect, useRef } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { PrimaryButton, TextButton } from '../ui-atoms/Buttons';
import { H2Text, BodyText, SmallText, H1Text } from '../ui-atoms/Typography';
import { OTPInput } from '../ui-atoms/Inputs';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { verifyOTP, sendOTP } from '../../utils/network';
import { useRoute, useNavigation } from '@react-navigation/native';
import { twStyles } from '../../theme/utils';
import { fonts } from '../../theme/fonts';
import { Ionicons } from '@expo/vector-icons';

// Helper function to clean phone number
const cleanPhoneNumber = (phone) => {
  if (!phone) {
    throw new Error('Phone number is required');
  }
  // Remove all non-digit characters
  const cleaned = phone.replace(/\D/g, '');
  // Get last 10 digits
  return cleaned.slice(-10);
};

const OTPScreen = ({ onBack, onSubmit }) => {
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(45);
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState(null);
  const [error, setError] = useState(null);
  const otpInputRef = useRef(null);
  const navigation = useNavigation();
  
  // Get phone number from route params using React Navigation v6
  const route = useRoute();
  const phoneNumber = route.params?.phoneNumber;
  
  // Clean phone number with error handling
  const cleanedPhoneNumber = React.useMemo(() => {
    try {
      return cleanPhoneNumber(phoneNumber);
    } catch (err) {
      setError('Invalid phone number');
      return null;
    }
  }, [phoneNumber]);
  
  // Get initial token when component mounts
  useEffect(() => {
    if (!cleanedPhoneNumber) {
      setError('Invalid phone number');
      return;
    }
    getInitialToken();
  }, [cleanedPhoneNumber]);
  
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);
  
  const getInitialToken = async () => {
    if (!cleanedPhoneNumber) return;
    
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
    if (!cleanedPhoneNumber) return;
    
    try {
      setIsLoading(true);
      setError(null);
      console.log('Resending OTP to phone:', cleanedPhoneNumber);
      const response = await sendOTP(cleanedPhoneNumber);
      console.log('Resend OTP Response:', response);
      setToken(response.sendOTP);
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
    if (!cleanedPhoneNumber) {
      Alert.alert('Error', 'Invalid phone number');
      return;
    }

    if (!token) {
      Alert.alert('Error', 'OTP token not found. Please try again.');
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      // Log the data being sent
      console.log('Verifying OTP with data:', {
        phone: cleanedPhoneNumber,
        otp: otpCode,
        token: token
      });
      
      const response = await verifyOTP(cleanedPhoneNumber, otpCode, token);
      
      // Store user data and tokens
      await AsyncStorage.setItem('userData', JSON.stringify(response.verifyOTP));
      await AsyncStorage.setItem('token', response.verifyOTP.token);
      await AsyncStorage.setItem('refreshToken', response.verifyOTP.refreshToken);
      await AsyncStorage.setItem('centerId', response.verifyOTP.user.profileData.centers[0]._id);
      await AsyncStorage.setItem('organizationId', response.verifyOTP.user.profileData.organization._id);
      
      // Log the stored data
      const storedData = await AsyncStorage.getItem('userData');
      console.log('Stored Refresh Token:', await AsyncStorage.getItem('refreshToken'));
      console.log('Stored Center ID:', await AsyncStorage.getItem('centerId'));
      console.log('Stored Organization ID:', await AsyncStorage.getItem('organizationId'));
      
      if (onSubmit) {
        onSubmit(response.verifyOTP);
      }
      navigation.navigate('UserDetails');
    } catch (error) {
      console.log('Error verifying OTP:', error);
      console.log('Error details:', {
        message: error.message,
        networkError: error.networkError,
        graphQLErrors: error.graphQLErrors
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
      <ScreenHeader 
        title="OTP Verification"
        onBack={() => navigation.navigate('Login')}
      />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[twStyles["container"], { flex: 1 }]}
      >
        <ScrollView 
          contentContainerStyle={[twStyles["scrollContent"], { flexGrow: 1 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
            <View style={[twStyles["flex-1"]]}>
              <H1Text style={[twStyles["mr-60"]]}>We have just sent you an SMS</H1Text>
              <SmallText style={[twStyles["mt-10"], twStyles["mb-40"], { opacity: 0.8 }]}>
                Enter the security code we just sent you on
                <BodyText> {'\n' + (phoneNumber || '+91-9876543210')}</BodyText>
              </SmallText>
              
              <OTPInput
                ref={otpInputRef}
                value={otpCode}
                onChangeText={setOtpCode}
              />
              
              <View style={[twStyles["items-center"], twStyles["mb-16"], twStyles["mt-16"]]}>
                <SmallText style={[{ opacity: 0.8, fontFamily: fonts.dmSans.medium }]}>
                  Didn't receive the code?{' '}
                  {countdown > 0 ? (
                    <SmallText style={[{ opacity: 0.6 }]}>Resend in {countdown}s</SmallText>
                  ) : (
                    <TextButton 
                      title="Resend" 
                      onPress={handleResend}
                      disabled={isLoading}
                    />
                  )}
                </SmallText>
              </View>

              {error && (
                <View style={[twStyles["row"], twStyles["mt-16"]]}>
                  <Ionicons name="alert-circle" size={24} color="red" />
                  <BodyText style={[twStyles["text-danger"], twStyles["ml-4"]]}>
                    {error}
                  </BodyText>
                </View>
              )}
            </View>
        </ScrollView>

        <View style={[twStyles["w-full"], { padding: 20 }]}>
          <PrimaryButton 
            title={isLoading ? "Checking OTP..." : "Proceed to fill details"} 
            onPress={handleSubmit}
            disabled={otpCode.length !== 6 || isLoading || !token}
          />
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

export default OTPScreen; 