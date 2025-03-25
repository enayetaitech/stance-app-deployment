import React, { useState } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { LogoWithText } from '../ui-atoms/Logo';
import { H1Text, BodyText } from '../ui-atoms/Typography';
import { TextInputField } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';

const LoginScreen = ({ onSubmit, navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');

  const handleSendOTP = () => {
    if (onSubmit) {
      onSubmit(phoneNumber);
    }
    navigation.navigate('OTP');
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
  logoContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  formContainer: {
    flex: 1,
  },
  description: {
    marginTop: 8,
    marginBottom: 24,
    opacity: 0.8,
  },
  input: {
    marginBottom: 24,
  },
  button: {
    marginTop: 16,
  },
});

export default LoginScreen; 