import React, { useState } from 'react';
import { View, StyleSheet, Image, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { LogoWithText } from '../ui-atoms/Logo';
import { H1Text, BodyText } from '../ui-atoms/Typography';
import { TextInputField, DateInput } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { SelectionOption } from '../ui-atoms/SelectionOption';
import GradientLayout from '../layouts/GradientLayout';

// Placeholder images for gender selection
const MALE_IMAGE = { uri: 'https://via.placeholder.com/100' };
const FEMALE_IMAGE = { uri: 'https://via.placeholder.com/100' };

const UserDetailsScreen = ({ onSubmit, navigation }) => {
  const [fullName, setFullName] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit({
        fullName,
        dateOfBirth,
        gender,
        email
      });
    }
    navigation.navigate('MainTabs');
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
              <H1Text>Provide your personal information</H1Text>
              <BodyText style={styles.description}>
                We'll send you a code. It helps keep your account secure.
              </BodyText>
              
              <TextInputField
                label="Full Name"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Enter your full name"
                style={styles.input}
              />

              <DateInput
                label="Date of Birth"
                value={dateOfBirth}
                onChangeText={setDateOfBirth}
                placeholder="Select your date of birth"
                style={styles.input}
              />

              <View style={styles.genderContainer}>
                <BodyText style={styles.label}>Gender</BodyText>
                <View style={styles.genderOptions}>
                  <SelectionOption
                    title="Male"
                    image={MALE_IMAGE}
                    selected={gender === 'male'}
                    onPress={() => setGender('male')}
                  />
                  <SelectionOption
                    title="Female"
                    image={FEMALE_IMAGE}
                    selected={gender === 'female'}
                    onPress={() => setGender('female')}
                  />
                </View>
              </View>

              <TextInputField
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                keyboardType="email-address"
                style={styles.input}
              />
            </View>
          </ContentContainer>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton 
            title="Proceed to Home" 
            onPress={handleSubmit}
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
    paddingTop: 10,
    paddingBottom: 20,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  logoContainer: {
    marginBottom: 40,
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
  genderContainer: {
    marginBottom: 24,
  },
  label: {
    marginBottom: 12,
  },
  genderOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
});

export default UserDetailsScreen; 