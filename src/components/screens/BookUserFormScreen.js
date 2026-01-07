import React, { useState, useEffect } from 'react';
import { View, KeyboardAvoidingView, Platform, ScrollView, Alert, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { H1Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { TextInputField, DateInput } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { LogoWithText } from '../ui-atoms/Logo';
import { createPatient, getCenters } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { useRoute, useNavigation } from '@react-navigation/native';
import { DEFAULT_ORGANIZATION_ID, DEFAULT_CENTER_ID } from '../../utils/constants';

const BookUserFormScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const phone = route.params?.phone || '';

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    gender: 'MALE',
    dob: '',
    bio: '',
  });
  const [formErrors, setFormErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [centerId, setCenterId] = useState(null);
  const [organizationId, setOrganizationId] = useState(null);

  useEffect(() => {
    loadCenterAndOrg();
  }, []);

  const loadCenterAndOrg = async () => {
    try {
      let center = await AsyncStorage.getItem('centerId');
      let org = await AsyncStorage.getItem('organizationId');

      if (!center || !org) {
        try {
          const centersData = await getCenters();
          if (centersData?.centers && centersData.centers.length > 0) {
            const firstCenter = centersData.centers[0];
            center = firstCenter._id;
            org = firstCenter.organization?._id;
            
            if (center) await AsyncStorage.setItem('centerId', center);
            if (org) await AsyncStorage.setItem('organizationId', org);
          }
        } catch (error) {
          console.log('Error getting centers, using defaults:', error);
          // Fallback to default organization ID and center ID if API fails
          if (!org) {
            org = DEFAULT_ORGANIZATION_ID;
            await AsyncStorage.setItem('organizationId', org);
          }
          if (!center) {
            center = DEFAULT_CENTER_ID;
            await AsyncStorage.setItem('centerId', center);
          }
        }
      }

      // Final fallback to defaults if still missing
      if (!org) {
        org = DEFAULT_ORGANIZATION_ID;
        await AsyncStorage.setItem('organizationId', org);
      }
      if (!center) {
        center = DEFAULT_CENTER_ID;
        await AsyncStorage.setItem('centerId', center);
      }

      setCenterId(center);
      setOrganizationId(org);
    } catch (error) {
      console.log('Error loading center/org, using defaults:', error);
      // Set default organization ID and center ID on error
      const defaultOrg = DEFAULT_ORGANIZATION_ID;
      const defaultCenter = DEFAULT_CENTER_ID;
      await AsyncStorage.setItem('organizationId', defaultOrg);
      await AsyncStorage.setItem('centerId', defaultCenter);
      setOrganizationId(defaultOrg);
      setCenterId(defaultCenter);
    }
  };

  const updateFormData = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.firstName || !formData.firstName.trim()) {
      errors.firstName = 'First name is required';
    }
    if (!phone || phone.length !== 10) {
      errors.phone = 'Phone number must be 10 digits';
    }
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Invalid email address';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    // Use centerId if available, otherwise use default
    const finalCenterId = centerId || DEFAULT_CENTER_ID;
    const finalOrgId = organizationId || DEFAULT_ORGANIZATION_ID;

    if (!finalCenterId) {
      Alert.alert('Error', 'Center not found. Please try again.');
      return;
    }

    try {
      setIsLoading(true);

      const dobDate = formData.dob ? new Date(formData.dob.split('-').reverse().join('-')) : null;
      const dobTimestamp = dobDate ? Math.floor(dobDate.getTime() / 1000) : null;

      const input = {
        phone: phone,
        firstName: formData.firstName,
        lastName: formData.lastName || undefined,
        email: formData.email || undefined,
        gender: formData.gender,
        bio: formData.bio || '',
        dob: dobTimestamp,
        centers: [finalCenterId],
        category: 'WEBSITE',
        patientType: 'OP_Patient',
        cohort: 'SURGICAL',
      };

      const response = await createPatient(input);
      const patient = response.createPatient;

      // Store user data
      const userData = {
        user: {
          _id: patient._id,
          seqNo: patient.seqNo,
          phone: patient.phone,
          email: patient.email,
          isActive: patient.isActive,
          userType: patient.userType,
          profileData: patient.profileData,
        },
      };

      await AsyncStorage.setItem('userData', JSON.stringify(userData));

      // Store centers/organization
      const centers = patient.profileData?.centers || [];
      const orgId = patient.profileData?.organization?._id || null;

      if (centers.length > 0 && centers[0]?._id) {
        await AsyncStorage.setItem('centerId', centers[0]._id);
      }
      if (orgId) {
        await AsyncStorage.setItem('organizationId', orgId);
      }

      Alert.alert('Success', 'Profile created successfully!', [
        {
          text: 'OK',
          onPress: async () => {
            try {
              // Clear any auth/session data so the user must login again
              await AsyncStorage.multiRemove([
                'token',
                'refreshToken',
                'centerId',
                'organizationId',
                'userData',
              ]);
            } catch (e) {
              console.log('Error clearing auth data after registration:', e);
            }

            // Force user back to Login; they need to login again after registration
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            });
          },
        },
      ]);
    } catch (error) {
      console.log('Error creating patient:', error);
      Alert.alert('Error', error.message || 'Failed to create patient. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Complete Your Profile" onBack={() => navigation.goBack()} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={[twStyles.container, { flex: 1 }]}
      >
        <ScrollView
          contentContainerStyle={[twStyles.scrollContent, { flexGrow: 1, paddingBottom: 100 }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[twStyles['w-full'], twStyles['mt-20']]}>
            <H1Text>Complete your profile details</H1Text>
            <SmallText style={[twStyles['mt-10'], { opacity: 0.8 }]}>
              Please fill in your information to continue
            </SmallText>

            <View style={styles.formRow}>
              <View style={styles.halfWidth}>
                <TextInputField
                  label="First Name *"
                  value={formData.firstName}
                  onChangeText={(text) => updateFormData('firstName', text)}
                  placeholder="First name"
                  error={formErrors.firstName}
                  style={styles.input}
                />
              </View>
              <View style={styles.halfWidth}>
                <TextInputField
                  label="Last Name"
                  value={formData.lastName}
                  onChangeText={(text) => updateFormData('lastName', text)}
                  placeholder="Last name"
                  style={styles.input}
                />
              </View>
            </View>

            <TextInputField
              label="Email Address"
              value={formData.email}
              onChangeText={(text) => updateFormData('email', text)}
              placeholder="your.email@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              error={formErrors.email}
              style={styles.input}
            />

            <View style={styles.input}>
              <BodyText style={styles.label}>Gender</BodyText>
              <View style={styles.genderContainer}>
                {[
                  { value: 'MALE', label: 'Male' },
                  { value: 'FEMALE', label: 'Female' },
                  { value: 'OTHER', label: 'Other' },
                ].map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.genderOption,
                      formData.gender === option.value && styles.genderOptionSelected,
                    ]}
                    onPress={() => updateFormData('gender', option.value)}
                  >
                    <BodyText
                      style={[
                        styles.genderText,
                        formData.gender === option.value && styles.genderTextSelected,
                      ]}
                    >
                      {option.label}
                    </BodyText>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <DateInput
              label="Date of Birth"
              value={formData.dob}
              onChangeText={(text) => updateFormData('dob', text)}
              placeholder="DD-MM-YYYY"
              style={styles.input}
            />

            <View style={styles.input}>
              <BodyText style={styles.label}>Bio / Notes (Optional)</BodyText>
              <TextInput
                style={styles.textArea}
                value={formData.bio}
                onChangeText={(text) => updateFormData('bio', text)}
                placeholder="Add any additional information..."
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </View>
        </ScrollView>

        <View style={[twStyles['w-full'], styles.footer]}>
          <PrimaryButton
            title={isLoading ? 'Creating Profile...' : 'Continue'}
            onPress={handleSubmit}
            disabled={isLoading}
          />
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  formRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  halfWidth: {
    width: '48%',
  },
  input: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 8,
    color: '#132644',
  },
  genderContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  genderOption: {
    flex: 1,
    padding: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    alignItems: 'center',
    marginHorizontal: 4,
    backgroundColor: 'white',
  },
  genderOptionSelected: {
    borderColor: '#132644',
    backgroundColor: '#F5F7FA',
  },
  genderText: {
    color: '#4A4A4A',
  },
  genderTextSelected: {
    color: '#132644',
    fontWeight: '600',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    fontSize: 16,
    fontFamily: 'DMSans-Regular',
    color: '#132644',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
});

export default BookUserFormScreen;

