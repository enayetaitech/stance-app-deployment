import React, { useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { H1Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';

const UserFeedbackScreen = ({ navigation }) => {
  const [concern, setConcern] = useState('');

  const handleClose = () => {
    navigation.navigate('MainTabs');
  };

  const handleSubmit = () => {
    // Handle the submission of feedback
    console.log('Submitting concern:', concern);
    // Navigate to home screen after submission
    navigation.navigate('FeedbackSuccess');
  };

  return (
    <GradientLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <H1Text style={styles.headerTitle}>Your Concern</H1Text>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#1E2A47" />
          </TouchableOpacity>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            multiline
            placeholder="Type in your concerns here. This helps us better understand and prepare for your upcoming session."
            placeholderTextColor="#6B6B6B"
            value={concern}
            onChangeText={setConcern}
            textAlignVertical="top"
          />
        </View>

        <View style={styles.footer}>
          <PrimaryButton
            title="Click here to submit"
            onPress={handleSubmit}
            style={styles.submitButton}
          />
        </View>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    color: '#1E2A47',
    marginBottom: 0,
  },
  closeButton: {
    padding: 8,
  },
  inputContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1E2A47',
    lineHeight: 24,
    textAlignVertical: 'top',
  },
  footer: {
    marginTop: 'auto',
  },
  submitButton: {
    backgroundColor: '#1E2A47',
  },
});

export default UserFeedbackScreen; 