import React, { useState } from 'react';
import { View, StyleSheet, Image, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { LogoWithText } from '../ui-atoms/Logo';
import { H1Text, BodyText } from '../ui-atoms/Typography';
import { TextInputField, DateInput } from '../ui-atoms/Inputs';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { SelectionOption } from '../ui-atoms/SelectionOption';

// Placeholder images for gender selection
const MALE_IMAGE = { uri: 'https://via.placeholder.com/100' };
const FEMALE_IMAGE = { uri: 'https://via.placeholder.com/100' };

const UserDetailsScreen = ({ onSubmit }) => {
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
            </View>
            
            <TextInputField
              label="Email ID"
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email address here"
              keyboardType="email-address"
              style={styles.input}
            />
            
            <PrimaryButton 
              title="Proceed to Home" 
              onPress={handleSubmit}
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
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 32,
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
    marginBottom: 16,
  },
  genderContainer: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 8,
    color: '#132644',
    fontWeight: 'bold',
  },
  genderOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  genderOption: {
    width: '48%',
  },
  button: {
    marginTop: 24,
    marginBottom: 20,
  },
});

export default UserDetailsScreen; 