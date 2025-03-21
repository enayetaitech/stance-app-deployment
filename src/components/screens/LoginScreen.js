import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { LogoWithText } from '../ui-atoms/Logo';
import { H1Text, BodyText } from '../ui-atoms/Typography';
import { TextInputField } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';

const LoginScreen = ({ onSubmit }) => {
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSendOTP = () => {
    if (onSubmit) {
      onSubmit(phoneNumber);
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
          <View style={styles.logoContainer}>
            <LogoWithText />
          </View>
          
          <View style={styles.formContainer}>
            <H1Text>Verify your phone number with code</H1Text>
            <BodyText style={styles.description}>
              We'll send you a code. It helps keep your account secure.
            </BodyText>
            
            <TextInputField
              label="Phone number"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              style={styles.input}
            />
            
            <PrimaryButton 
              title="Send OTP" 
              onPress={handleSendOTP}
              style={styles.button}
            />
          </View>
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
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 48,
    marginTop: 20,
  },
  formContainer: {
    width: '100%',
  },
  description: {
    marginTop: 8,
    marginBottom: 24,
  },
  input: {
    marginBottom: 32,
  },
  button: {
    marginTop: 16,
    marginBottom: 20,
  },
});

export default LoginScreen; 