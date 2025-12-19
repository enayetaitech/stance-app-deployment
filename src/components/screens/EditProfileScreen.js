/* eslint-disable prettier/prettier */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TextInput, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText } from '../ui-atoms/Typography';
import { TextInputField, DateInput } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { SelectionOption } from '../ui-atoms/SelectionOption';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { MALE_IMAGE, FEMALE_IMAGE } from '../../utils/constants';
import { colors } from '../../theme/colors';
import { updatePatient } from '../../utils/network';

const sanitizeName = (text) => {
  return text.replace(/[^A-Za-z .'-]/g, '').slice(0, 50);
};

const isValidName = (name) => {
  const trimmed = name.trim();
  if (!trimmed) return false;
  if (!/^[A-Za-z .'-]+$/.test(trimmed)) return false;
  return /[A-Za-z]/.test(trimmed);
};

const EditProfileScreen = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [bio, setBio] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        const { profileData } = userData?.user || {};

        if (profileData) {
          setFirstName(profileData.firstName || '');
          setLastName(profileData.lastName || '');
          setGender(profileData.gender?.toLowerCase() || '');
          setBio(profileData.bio || '');

          // Convert timestamp to date string (DD-MM-YYYY)
          // dob is stored as timestamp in milliseconds
          if (profileData.dob) {
            const date = new Date(profileData.dob);
            const day = String(date.getDate()).padStart(2, '0');
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const year = date.getFullYear();
            setDateOfBirth(`${day}-${month}-${year}`);
          }
        }
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!firstName.trim()) {
      newErrors.firstName = 'First name is required';
    } else if (!isValidName(firstName)) {
      newErrors.firstName = 'First name can contain only letters and basic punctuation';
    }
    if (!lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    } else if (!isValidName(lastName)) {
      newErrors.lastName = 'Last name can contain only letters and basic punctuation';
    }
    if (!dateOfBirth) {
      newErrors.dateOfBirth = 'Date of birth is required';
    }
    if (!gender) {
      newErrors.gender = 'Please select your gender';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (validateForm()) {
      try {
        setIsLoading(true);
        const userDataString = await AsyncStorage.getItem('userData');
        const userData = JSON.parse(userDataString);

        if (!userData?.user?._id) {
          Alert.alert('Error', 'User ID not found. Please login again.');
          setIsLoading(false);
          return;
        }

        // Convert date string (DD-MM-YYYY) to timestamp (in milliseconds)
        const [day, month, year] = dateOfBirth.split('-');
        const dobTimestamp = new Date(`${year}-${month}-${day}`).getTime();

        // Prepare the input for the API
        const updateInput = {
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          gender: gender.toUpperCase(),
          dob: dobTimestamp,
          bio: bio.trim() || null,
        };

        // Call the API to update the patient profile
        console.log('Updating patient profile via API:', userData.user._id, updateInput);
        const response = await updatePatient(userData.user._id, updateInput);

        if (response?.updatePatient) {
          // Update AsyncStorage with the response from the API
          const updatedUserData = {
            ...userData,
            user: {
              ...userData.user,
              ...response.updatePatient,
              profileData: {
                ...userData.user.profileData,
                ...response.updatePatient.profileData,
              },
            },
          };

          await AsyncStorage.setItem('userData', JSON.stringify(updatedUserData));
          console.log('Profile updated successfully:', updatedUserData);

          // Navigate back to profile screen
          navigation.goBack();
        } else {
          throw new Error('No data returned from API');
        }
      } catch (error) {
        console.log('Error updating user data:', error);
        Alert.alert(
          'Error',
          error.message || 'Failed to update profile. Please try again.',
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Edit Profile" />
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
            <View style={styles.formContainer}>
              <TextInputField
                label="First Name"
                value={firstName}
                onChangeText={(text) => setFirstName(sanitizeName(text))}
                placeholder="Enter your first name"
                error={errors.firstName}
                style={styles.input}
                maxLength={50}
              />

              <TextInputField
                label="Last Name"
                value={lastName}
                onChangeText={(text) => setLastName(sanitizeName(text))}
                placeholder="Enter your last name"
                error={errors.lastName}
                style={styles.input}
                maxLength={50}
              />

              <DateInput
                label="Date of Birth"
                value={dateOfBirth}
                onChangeText={setDateOfBirth}
                placeholder="DD-MM-YYYY"
                error={errors.dateOfBirth}
                style={styles.input}
              />

              <View style={styles.genderSection}>
                <BodyText style={styles.label}>Gender</BodyText>
                <View style={styles.genderOptions}>
                  <SelectionOption
                    title="Male"
                    image={MALE_IMAGE}
                    selected={gender === 'male'}
                    onPress={() => setGender('male')}
                    style={styles.genderOption}
                  />
                  <SelectionOption
                    title="Female"
                    image={FEMALE_IMAGE}
                    selected={gender === 'female'}
                    onPress={() => setGender('female')}
                    style={styles.genderOption}
                  />
                </View>
                {errors.gender && <BodyText style={styles.errorText}>{errors.gender}</BodyText>}
              </View>

              <View style={styles.bioSection}>
                <BodyText style={styles.label}>Bio</BodyText>
                <TextInput
                  style={[styles.bioInput, errors.bio && styles.inputError]}
                  value={bio}
                  onChangeText={setBio}
                  placeholder="Tell us about yourself"
                  placeholderTextColor={colors.tertiary}
                  multiline
                  numberOfLines={4}
                  maxLength={500}
                />
                {errors.bio && <BodyText style={styles.errorText}>{errors.bio}</BodyText>}
              </View>
            </View>
          </ContentContainer>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title={isLoading ? 'Saving...' : 'Save Changes'}
            onPress={handleSubmit}
            disabled={isLoading}
          />
        </View>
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
    paddingBottom: 90,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  formContainer: {
    flex: 1,
  },
  input: {
    marginBottom: 20,
  },
  genderSection: {
    marginBottom: 20,
  },
  label: {
    marginBottom: 12,
    color: colors.primary,
    fontFamily: 'DMSans-Bold',
  },
  genderOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  genderOption: {
    flex: 0.48,
  },
  errorText: {
    color: '#FF3B30',
    fontSize: 12,
    marginTop: 4,
  },
  bioSection: {
    marginBottom: 20,
  },
  bioInput: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: colors.borderGradient?.start || '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 13,
    color: colors.primary,
    fontFamily: 'DMSans-Regular',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: colors.danger || '#FF3B30',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -3,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
});

export default EditProfileScreen;

