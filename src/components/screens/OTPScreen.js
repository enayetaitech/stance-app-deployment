import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { BackButton, PrimaryButton, TextButton } from '../ui-atoms/Buttons';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { OTPInput } from '../ui-atoms/Inputs';
import GradientLayout from '../layouts/GradientLayout';

const OTPScreen = ({ phoneNumber = '+91 - 8130761120', onBack, onSubmit, navigation }) => {
  const [otpCode, setOtpCode] = useState('');
  const [countdown, setCountdown] = useState(45);
  const otpInputRef = useRef(null);
  
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);
  
  const handleResend = () => {
    setOtpCode('');
    setCountdown(45);
    // Resend OTP logic would go here
  };
  
  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(otpCode);
    }
    navigation.navigate('UserDetails');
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
              <BackButton onPress={onBack} />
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
                    <TextButton title="Resend" onPress={handleResend} />
                  )}
                </SmallText>
              </View>
              
              <PrimaryButton 
                title="Verify" 
                onPress={handleSubmit}
                style={styles.button}
                disabled={otpCode.length !== 6}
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
    marginBottom: 32,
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
});

export default OTPScreen; 