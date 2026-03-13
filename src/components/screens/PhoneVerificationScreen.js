import React, { useState, useEffect } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { H1Text, SmallText } from '../ui-atoms/Typography';
import { TextInputField } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { LogoWithText } from '../ui-atoms/Logo';
import { sendPhoneOTP, checkPatientByPhone, getCenters } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import GradientLayout from '../layouts/GradientLayout';
import { DEFAULT_ORGANIZATION_ID } from '../../utils/constants';

const PhoneVerificationScreen = ({ navigation }) => {
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [organizationId, setOrganizationId] = useState(null);

  useEffect(() => {
    loadOrganizationId();
  }, []);

  const loadOrganizationId = async () => {
    try {
      // Try to get from AsyncStorage first
      let orgId = await AsyncStorage.getItem('organizationId');
      
      if (!orgId) {
        // If not in storage, get from centers API
        try {
          const centersData = await getCenters();
          if (centersData?.centers && centersData.centers.length > 0) {
            const firstCenter = centersData.centers[0];
            orgId = firstCenter.organization?._id;
            if (orgId) {
              await AsyncStorage.setItem('organizationId', orgId);
            }
          }
        } catch (error) {
          console.log('Error getting centers, using default organization ID:', error);
          // Fallback to default organization ID if API fails
          orgId = DEFAULT_ORGANIZATION_ID;
          await AsyncStorage.setItem('organizationId', orgId);
        }
      }
      
      // If still no orgId, use default
      if (!orgId) {
        orgId = DEFAULT_ORGANIZATION_ID;
        await AsyncStorage.setItem('organizationId', orgId);
      }
      
      setOrganizationId(orgId);
    } catch (error) {
      console.log('Error loading organization ID, using default:', error);
      // Fallback to default on any error
      setOrganizationId(DEFAULT_ORGANIZATION_ID);
    }
  };

  const handlePhoneChange = (text) => {
    // Only allow digits and limit to 10
    const digitsOnly = text.replace(/\D/g, '').slice(0, 10);
    setPhone(digitsOnly);
  };

  const handleVerify = async () => {
    if (!phone || phone.length !== 10) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }

    try {
      setIsLoading(true);
      
      // Try to get organizationId if not already loaded
      let orgId = organizationId;
      if (!orgId) {
        try {
          const centersData = await getCenters();
          if (centersData?.centers && centersData.centers.length > 0) {
            const firstCenter = centersData.centers[0];
            orgId = firstCenter.organization?._id;
            if (orgId) {
              await AsyncStorage.setItem('organizationId', orgId);
              setOrganizationId(orgId);
            }
          }
        } catch (error) {
          console.log('Error getting centers, using default organization ID:', error.message || error);
          // Fallback to default organization ID if API fails
          orgId = DEFAULT_ORGANIZATION_ID;
          await AsyncStorage.setItem('organizationId', orgId);
          setOrganizationId(orgId);
        }
      }

      // Final fallback to default if still no orgId
      if (!orgId) {
        orgId = DEFAULT_ORGANIZATION_ID;
        await AsyncStorage.setItem('organizationId', orgId);
        setOrganizationId(orgId);
      }
      
      // Check if patient exists
      let checkResult;
      try {
        checkResult = await checkPatientByPhone(phone, orgId);
      } catch (error) {
        console.log('Error checking patient by phone (API may require auth), treating as new user:', error.message || error);
        // If checkPatientByPhone fails (e.g., requires auth), treat as new user
        // Navigate directly to book user form
        await AsyncStorage.setItem('phoneForOTP', phone);
        await AsyncStorage.setItem('booking-user-type', 'new');
        await AsyncStorage.removeItem('booking-patient-status');
        navigation.navigate('BookUserForm', {
          phone,
        });
        setIsLoading(false);
        return;
      }
      
      const { exists, isInDifferentOrg, patient } = checkResult?.checkPatientByPhone || {};
      const patientEmail = patient?.email || '';
      const patientStatus = patient?.profileData?.status || null;
      const isRepeatStatus = patientStatus === 'ACTIVE' || patientStatus === 'PACKAGE';

      if (exists) {
        const userType = isRepeatStatus ? 'repeat' : 'new';
        await AsyncStorage.setItem('booking-user-type', userType);
        if (patientStatus) {
          await AsyncStorage.setItem('booking-patient-status', patientStatus);
        } else {
          await AsyncStorage.removeItem('booking-patient-status');
        }
      } else {
        await AsyncStorage.setItem('booking-user-type', 'new');
        await AsyncStorage.removeItem('booking-patient-status');
      }

      if (exists && !isInDifferentOrg) {
        // Existing user - navigate to email input screen (LoginScreen)
        await AsyncStorage.setItem('phoneForOTP', phone);
        navigation.navigate('Login', {
          isExistingUser: true,
          phone: phone,
          patientId: patient?._id || null,
          ...(patientEmail ? { email: patientEmail } : {}),
        });
      } else if (exists && isInDifferentOrg) {
        // User exists in different organization - navigate to email input screen
        await AsyncStorage.setItem('phoneForOTP', phone);
        await AsyncStorage.setItem('crossOrgPatient', JSON.stringify(patient));
        navigation.navigate('Login', {
          isExistingUser: true,
          phone: phone,
          isCrossOrg: true,
          patientId: patient?._id || null,
          ...(patientEmail ? { email: patientEmail } : {}),
        });
      } else {
        // New user - navigate to book user form
        await AsyncStorage.setItem('phoneForOTP', phone);
        navigation.navigate('BookUserForm', {
          phone,
        });
      }
    } catch (error) {
      console.log('Error verifying phone:', error.message || error);
      // If all else fails, treat as new user and navigate to form
      try {
        await AsyncStorage.setItem('phoneForOTP', phone);
        navigation.navigate('BookUserForm', {
          phone,
        });
      } catch (navError) {
        console.log('Navigation error:', navError);
        Alert.alert('Error', 'Failed to verify phone number. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GradientLayout>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[twStyles.container, { flex: 1 }]}
      >
        <ScrollView
          contentContainerStyle={[twStyles.scrollContent, { flexGrow: 1 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View>
            <LogoWithText />
          </View>

          <View style={[twStyles['w-full'], twStyles['mt-75']]}>
            <H1Text>Verify your phone number with code</H1Text>
            <SmallText style={[twStyles['mt-10']]}>
              We'll send you a code. It helps us keep your account safe and secure.
            </SmallText>

            <TextInputField
              label="Phone Number"
              value={phone}
              onChangeText={handlePhoneChange}
              placeholder="Enter your 10-digit mobile number"
              keyboardType="phone-pad"
              style={[twStyles['mt-40']]}
              maxLength={10}
            />
          </View>
        </ScrollView>

        <View style={[twStyles['w-full'], { padding: 20 }]}>
          <PrimaryButton
            title={isLoading ? 'Verifying...' : 'Verify Number'}
            onPress={handleVerify}
            disabled={isLoading || !phone || phone.length !== 10}
          />
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

export default PhoneVerificationScreen;

