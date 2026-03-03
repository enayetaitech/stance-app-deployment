/* eslint-disable prettier/prettier */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { H1Text, SmallText } from '../ui-atoms/Typography';
import { TextInputField } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { LogoWithText } from '../ui-atoms/Logo';
import { sendOTP } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import GradientLayout from '../layouts/GradientLayout';

const LoginScreen = ({ onSubmit, navigation }) => {
  const route = useRoute();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Get route params if available (for existing users coming from phone verification)
  const isExistingUser = route?.params?.isExistingUser || false;
  const phone = route?.params?.phone || null;
  const isCrossOrg = route?.params?.isCrossOrg || false;
  const routeEmail = route?.params?.email;

  useEffect(() => {
    if (typeof routeEmail === 'string') {
      setEmail(routeEmail);
    }
  }, [routeEmail]);

  const normalizedEmail = useMemo(() => email.trim(), [email]);
  const isSendDisabled = isLoading || !normalizedEmail;

  const handleSendOTP = useCallback(async () => {
    // eslint-disable-next-line prettier/prettier
    try {
      setIsLoading(true);
      const response = await sendOTP(normalizedEmail);
      if (onSubmit) {
        onSubmit(normalizedEmail);
      }
      navigation.navigate('OTP', {
        email: normalizedEmail,
        token: response.sendEmailOTP,
        isExistingUser: isExistingUser,
        phone: phone,
        isCrossOrg: isCrossOrg,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to send OTP. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [isCrossOrg, isExistingUser, navigation, normalizedEmail, onSubmit, phone]);

  return (
    <GradientLayout>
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
          <View>
            <LogoWithText />
          </View>

          <View style={[twStyles['w-full'], twStyles['mt-75']]}>
            <H1Text>Verify your email with code</H1Text>
            <SmallText style={[twStyles['mt-10']]}>
              We'll send you a code. It helps us keep your account safe and secure.
            </SmallText>

            <TextInputField
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email address"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              style={[twStyles['mt-40']]}
            />
          </View>
        </ScrollView>

        <View style={[twStyles['w-full'], { padding: 20 }]}>
          <PrimaryButton
            title={isLoading ? 'Sending OTP...' : 'Send OTP'}
            onPress={handleSendOTP}
            disabled={isSendDisabled}
          />
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

export default LoginScreen;
