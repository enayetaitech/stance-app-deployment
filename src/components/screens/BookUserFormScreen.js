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
import BottomSheet from '../ui-molecules/BottomSheet';
import LocationSelector from '../ui-molecules/LocationSelector';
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
  const [centers, setCenters] = useState([]);
  const [selectedCenterName, setSelectedCenterName] = useState('');
  const [isCenterSheetVisible, setCenterSheetVisible] = useState(false);
  const [isCentersLoading, setIsCentersLoading] = useState(false);

  useEffect(() => {
    loadCenterAndOrg();
  }, []);

  const loadCenterAndOrg = async () => {
    try {
      setIsCentersLoading(true);

      let storedCenter = await AsyncStorage.getItem('centerId');
      let storedOrg = await AsyncStorage.getItem('organizationId');

      let centersList = [];
      try {
        const centersData = await getCenters();
        if (centersData?.centers && centersData.centers.length > 0) {
          centersList = centersData.centers;
          setCenters(centersList);
        }
      } catch (error) {
        console.log('Error getting centers list:', error);
      }

      if ((!storedCenter || !storedOrg) && centersList.length > 0) {
        const firstCenter = centersList[0];
        if (!storedCenter && firstCenter?._id) {
          storedCenter = firstCenter._id;
        }
        if (!storedOrg && firstCenter?.organization?._id) {
          storedOrg = firstCenter.organization._id;
        }
      }

      if (!storedOrg) {
        storedOrg = DEFAULT_ORGANIZATION_ID;
      }
      if (!storedCenter) {
        storedCenter = DEFAULT_CENTER_ID;
      }

      try {
        await AsyncStorage.setItem('centerId', storedCenter);
        await AsyncStorage.setItem('organizationId', storedOrg);
      } catch (storageError) {
        console.log('Error saving center/org to storage:', storageError);
      }

      setCenterId(storedCenter);
      setOrganizationId(storedOrg);

      if (centersList.length > 0) {
        const displayCenter = centersList.find((c) => c._id === storedCenter);
        if (displayCenter?.name) {
          setSelectedCenterName(String(displayCenter.name));
        }
      }
    } catch (error) {
      console.log('Error loading center/org, using defaults:', error);
      const defaultOrg = DEFAULT_ORGANIZATION_ID;
      const defaultCenter = DEFAULT_CENTER_ID;
      setOrganizationId(defaultOrg);
      setCenterId(defaultCenter);
      try {
        await AsyncStorage.setItem('organizationId', defaultOrg);
        await AsyncStorage.setItem('centerId', defaultCenter);
      } catch (storageError) {
        console.log('Error saving default center/org to storage:', storageError);
      }
    } finally {
      setIsCentersLoading(false);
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

    if (!centerId) {
      errors.center = 'Please select a center';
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
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        enabled={Platform.OS === 'ios'}
        style={[twStyles.container, { flex: 1 }]}
      >
        <ScrollView
          contentContainerStyle={[twStyles.scrollContent, { paddingBottom: 100 }]}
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
              <BodyText style={styles.label}>Center *</BodyText>
              <TouchableOpacity
                style={[
                  styles.centerSelector,
                  formErrors.center && styles.centerSelectorError,
                ]}
                onPress={() => {
                  if (!centers || centers.length === 0) {
                    Alert.alert(
                      'Centers not available',
                      'Unable to load centers right now. Please try again.',
                    );
                    return;
                  }
                  setCenterSheetVisible(true);
                }}
                disabled={isCentersLoading}
              >
                <BodyText style={styles.centerSelectorText}>
                  {isCentersLoading
                    ? 'Loading centers...'
                    : selectedCenterName || 'Select Center'}
                </BodyText>
              </TouchableOpacity>
              {formErrors.center && (
                <SmallText style={styles.errorText}>{formErrors.center}</SmallText>
              )}
            </View>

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

      <BottomSheet
        isVisible={isCenterSheetVisible}
        onClose={() => setCenterSheetVisible(false)}
        title="Select Center"
      >
        <LocationSelector
          locations={(centers || []).map((center) => {
            const centerName = String(center?.name || 'Unknown Center');
            const centerAddress = center?.address
              ? `${String(center.address.street || '')}, ${String(center.address.city || '')}, ${String(center.address.state || '')} ${String(center.address.zip || '')}`
                  .trim() || 'No address available'
              : 'No address available';

            return {
              name: centerName,
              address: centerAddress,
            };
          })}
          selectedLocation={String(selectedCenterName || '')}
          onLocationSelect={async (locationName) => {
            const selectedCenter = (centers || []).find(
              (c) => String(c?.name || '') === locationName,
            );

            if (selectedCenter?._id) {
              setCenterId(selectedCenter._id);
              setSelectedCenterName(String(selectedCenter.name || ''));
              setFormErrors((prev) => ({ ...prev, center: undefined }));

              try {
                await AsyncStorage.setItem('centerId', selectedCenter._id);
                const orgId =
                  selectedCenter.organization?._id ||
                  organizationId ||
                  DEFAULT_ORGANIZATION_ID;
                setOrganizationId(orgId);
                await AsyncStorage.setItem('organizationId', orgId);
              } catch (error) {
                console.log('Error saving selected center/org:', error);
              }
            }

            setCenterSheetVisible(false);
          }}
        />
      </BottomSheet>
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
  centerSelector: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 12,
    backgroundColor: 'white',
  },
  centerSelectorError: {
    borderColor: '#FF3B30',
  },
  centerSelectorText: {
    color: '#132644',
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
  errorText: {
    color: '#FF3B30',
    marginTop: 4,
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

