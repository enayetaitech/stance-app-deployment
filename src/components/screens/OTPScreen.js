import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { BackButton, PrimaryButton, TextButton } from '../ui-atoms/Buttons';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { OTPInput } from '../ui-atoms/Inputs';

const OTPScreen = ({ phoneNumber = '+91 - 8130761120', onBack, onSubmit }) => {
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
  };
  
  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardAvoidingView}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollView}
        keyboardShouldPersistTaps="handled"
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
            </BodyText>
            <BodyText style={styles.phoneNumber}>{phoneNumber}</BodyText>
            
            <View style={styles.otpContainer}>
              <OTPInput
                value={otpCode}
                onChangeText={setOtpCode}
                codeLength={6}
                autoFocus={true}
              />
            </View>
            
            <View style={styles.resendContainer}>
              <SmallText>Didn't get the code? </SmallText>
              {countdown > 0 ? (
                <SmallText>{countdown}s</SmallText>
              ) : (
                <TextButton 
                  title="Resend it" 
                  onPress={handleResend}
                  textStyle={styles.resendText}
                />
              )}
            </View>
          </View>
          
          <PrimaryButton 
            title="Proceed to fill details" 
            onPress={handleSubmit}
            disabled={otpCode.length !== 6}
            style={styles.button}
          />
        </ContentContainer>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 48,
    marginTop: 10,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    marginRight: 40, // To offset the back button and center the title
  },
  content: {
    flex: 1,
  },
  description: {
    marginTop: 8,
  },
  phoneNumber: {
    fontWeight: 'bold',
    marginTop: 4,
    marginBottom: 32,
  },
  otpContainer: {
    marginBottom: 24,
  },
  resendContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resendText: {
    color: '#132644',
    textDecorationLine: 'underline',
  },
  button: {
    marginBottom: 20,
  },
});

export default OTPScreen; 