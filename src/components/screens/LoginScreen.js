/* eslint-disable prettier/prettier */
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { H1Text, SmallText, BodyText } from '../ui-atoms/Typography';
import { TextInputField } from '../ui-atoms/Inputs';
import { PrimaryButton, TextButton } from '../ui-atoms/Buttons';
import { LogoWithText } from '../ui-atoms/Logo';
import { getPatientByPhone, sendOTP, updatePatient } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import GradientLayout from '../layouts/GradientLayout';

const LoginScreen = ({ onSubmit, navigation }) => {
  const route = useRoute();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [isResolvingPatient, setIsResolvingPatient] = useState(false);
  const [emailError, setEmailError] = useState('');
  const [resolvedPatientId, setResolvedPatientId] = useState(route?.params?.patientId || null);

  // Get route params if available (for existing users coming from phone verification)
  const isExistingUser = route?.params?.isExistingUser || false;
  const phone = route?.params?.phone || null;
  const isCrossOrg = route?.params?.isCrossOrg || false;
  const routeEmail = route?.params?.email;
  const patientId = route?.params?.patientId || null;

  useEffect(() => {
    if (typeof routeEmail === 'string') {
      setEmail(routeEmail);
      setEmailError('');
    }
  }, [routeEmail]);

  useEffect(() => {
    if (patientId) {
      setResolvedPatientId(patientId);
      return;
    }

    if (!phone) {
      return;
    }

    let isMounted = true;

    const loadPatient = async () => {
      try {
        setIsResolvingPatient(true);
        const response = await getPatientByPhone(phone);
        if (isMounted && response?.patientByPhone?._id) {
          setResolvedPatientId(response.patientByPhone._id);
        }
      } catch (error) {
        console.log('Error resolving patient by phone:', error);
      } finally {
        if (isMounted) {
          setIsResolvingPatient(false);
        }
      }
    };

    loadPatient();

    return () => {
      isMounted = false;
    };
  }, [patientId, phone]);

  const normalizedEmail = useMemo(() => email.trim(), [email]);
  const hasValidEmail = useMemo(() => /\S+@\S+\.\S+/.test(normalizedEmail), [normalizedEmail]);
  const isSendDisabled =
    isLoading ||
    isUpdatingEmail ||
    isResolvingPatient ||
    isEditingEmail ||
    !normalizedEmail ||
    !hasValidEmail;

  const handleEmailChange = useCallback((text) => {
    setEmail(text);
    if (emailError) {
      setEmailError('');
    }
  }, [emailError]);

  const persistUpdatedEmail = useCallback(async (updatedEmail) => {
    const userDataString = await AsyncStorage.getItem('userData');
    if (!userDataString) return;

    const userData = JSON.parse(userDataString);
    const updatedUserData = {
      ...userData,
      user: {
        ...userData.user,
        email: updatedEmail,
      },
    };
    await AsyncStorage.setItem('userData', JSON.stringify(updatedUserData));
  }, []);

  const handleEditEmail = useCallback(async () => {
    if (!isEditingEmail) {
      setIsEditingEmail(true);
      setEmailError('');
      return;
    }

    if (!normalizedEmail) {
      setEmailError('Email is required');
      return;
    }

    if (!hasValidEmail) {
      setEmailError('Please enter a valid email');
      return;
    }

    if (!resolvedPatientId) {
      setEmailError('Patient information is missing');
      return;
    }

    try {
      setIsUpdatingEmail(true);
      await updatePatient(resolvedPatientId, { email: normalizedEmail }, { skipAuth: true });
      await persistUpdatedEmail(normalizedEmail);
      setEmail(normalizedEmail);
      setIsEditingEmail(false);
      Alert.alert('Success', 'Email updated successfully.');
    } catch (error) {
      console.log('Error updating email:', error);
      Alert.alert('Error', error.message || 'Failed to update email. Please try again.');
    } finally {
      setIsUpdatingEmail(false);
    }
  }, [hasValidEmail, isEditingEmail, normalizedEmail, persistUpdatedEmail, resolvedPatientId]);

  const handleSendOTP = useCallback(async () => {
    if (!hasValidEmail) {
      setEmailError('Please enter a valid email');
      return;
    }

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
  }, [hasValidEmail, isCrossOrg, isExistingUser, navigation, normalizedEmail, onSubmit, phone]);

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

            <View style={[twStyles['mt-40']]}>
              <View style={styles.labelRow}>
                <BodyText style={styles.label}>Email</BodyText>
                <TextButton
                  title={
                    isResolvingPatient
                      ? 'Loading...'
                      : isUpdatingEmail
                        ? 'Saving...'
                        : isEditingEmail
                          ? 'Save'
                          : 'Edit'
                  }
                  onPress={handleEditEmail}
                  disabled={isUpdatingEmail || isResolvingPatient}
                  style={styles.editButton}
                  textStyle={styles.editButtonText}
                />
              </View>
              <TextInputField
                value={email}
                onChangeText={handleEmailChange}
                placeholder="Enter your email address"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={isEditingEmail}
                error={emailError}
                inputStyle={!isEditingEmail ? styles.readOnlyInput : null}
              />
            </View>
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

const styles = StyleSheet.create({
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  label: {
    color: colors.primary,
  },
  editButton: {
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  editButtonText: {
    color: colors.primary,
    fontSize: 14,
  },
  readOnlyInput: {
    color: colors.primary,
    backgroundColor: '#FFFFFF',
  },
});
