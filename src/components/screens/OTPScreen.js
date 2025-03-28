import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { BackButton, PrimaryButton, TextButton } from '../ui-atoms/Buttons';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { OTPInput } from '../ui-atoms/Inputs';
import GradientLayout from '../layouts/GradientLayout';
import { verifyOTP, sendOTP } from '../../utils/network';
import { useRoute, useNavigation } from '@react-navigation/native';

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
      console.error('Error getting initial token:', error);
      setError('Failed to initialize OTP verification. Please try again.');
      Alert.alert('Error', 'Failed to initialize OTP verification. Please try again.');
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
      console.error('Error resending OTP:', error);
      setError('Failed to resend OTP. Please try again.');
      Alert.alert('Error', 'Failed to resend OTP. Please try again.');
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
      await AsyncStorage.setItem('centerId', response.verifyOTP.user.profileData.centers[0]._id);
      await AsyncStorage.setItem('organizationId', response.verifyOTP.user.profileData.organization._id);
      
      // Log the stored data
      const storedData = await AsyncStorage.getItem('userData');
      console.log('Stored User Data:', JSON.parse(storedData));
      console.log('Stored Center ID:', await AsyncStorage.getItem('centerId'));
      console.log('Stored Organization ID:', await AsyncStorage.getItem('organizationId'));
      
      if (onSubmit) {
        onSubmit(response.verifyOTP);
      }
      navigation.navigate('UserDetails');
    } catch (error) {
      console.error('Error verifying OTP:', error);
      console.error('Error details:', {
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

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigation.goBack();
    }
  };
  
  return (
    <GradientLayout>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardAvoidingView}
      >
        <ScrollView 
          contentContainerStyle={styles.scrollView}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ContentContainer style={styles.container}>
            <View style={styles.header}>
              <BackButton onPress={handleBack} />
              <H2Text style={styles.headerTitle}>OTP Verification</H2Text>
            </View>
            
            <View style={styles.content}>
              <H2Text>We have just sent you an SMS</H2Text>
              <BodyText style={styles.description}>
                Enter the security code we just sent you on
                <BodyText style={styles.phoneNumber}> {phoneNumber}</BodyText>
              </BodyText>
              
              <OTPInput
                ref={otpInputRef}
                value={otpCode}
                onChangeText={setOtpCode}
              />
              
              <View style={styles.resendContainer}>
                <SmallText style={styles.resendText}>
                  Didn't receive the code?{' '}
                  {countdown > 0 ? (
                    <SmallText style={styles.countdown}>Resend in {countdown}s</SmallText>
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
                <BodyText style={styles.errorText}>{error}</BodyText>
              )}
              
              <PrimaryButton 
                title={isLoading ? "Verifying..." : "Verify"} 
                onPress={handleSubmit}
                style={styles.button}
                disabled={otpCode.length !== 6 || isLoading || !token}
              />
            </View>
          </ContentContainer>
        </ScrollView>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
    paddingTop: 10,
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  headerTitle: {
    marginLeft: 16,
  },
  content: {
    flex: 1,
  },
  description: {
    marginTop: 8,
    marginBottom: 32,
    opacity: 0.8,
  },
  phoneNumber: {
    fontWeight: '600',
  },
  otpInput: {
    marginBottom: 24,
  },
  resendContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  resendText: {
    opacity: 0.8,
  },
  countdown: {
    opacity: 0.6,
  },
  button: {
    marginTop: 16,
  },
  errorText: {
    color: '#FF3B30',
    textAlign: 'center',
    marginBottom: 16,
  },
});

export default OTPScreen; 