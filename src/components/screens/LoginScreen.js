import React, { useState } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { H1Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { TextInputField } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { LogoWithText } from '../ui-atoms/Logo';
import { sendOTP } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import GradientLayout from '../layouts/GradientLayout';

const LoginScreen = ({ onSubmit, navigation }) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendOTP = async () => {
    try {
      setIsLoading(true);
      const response = await sendOTP(`${phoneNumber}`);
      if (onSubmit) {
        onSubmit(phoneNumber);
      }
      navigation.navigate('OTP', { 
        phoneNumber,
        token: response.sendOTP 
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GradientLayout>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[twStyles["container"], { flex: 1 }]}
      >
        <ScrollView 
          contentContainerStyle={[twStyles["scrollContent"], { flexGrow: 1 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <LogoWithText />
          </View>
          
          <View style={[twStyles["w-full"], twStyles["mt-75"]]}>
            <H1Text>Verify your phone number with code</H1Text>
            <SmallText style={[twStyles["mt-10"]]}>
              We'll send you a code. It helps us keep your account safe and secure.
            </SmallText>
            
            <TextInputField
              label="Phone number"
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="Enter your phone number"
              keyboardType="phone-pad"
              maxLength={10}
              style={[twStyles["mt-40"]]}
            />
          </View>
        </ScrollView>

        <View style={[twStyles["w-full"], { padding: 20 }]}>
          <PrimaryButton 
            title={isLoading ? "Sending OTP..." : "Send OTP"}
            onPress={handleSendOTP}
            disabled={isLoading || !phoneNumber}
          />
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

export default LoginScreen; 