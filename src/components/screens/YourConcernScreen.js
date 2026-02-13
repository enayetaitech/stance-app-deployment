import React, { useState } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { Ionicons } from '@expo/vector-icons';

const YourConcernScreen = ({ navigation, route }) => {
  const [concernText, setConcernText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const appointmentId = route?.params?.appointmentId;

  const handleSubmit = async () => {
    if (!concernText.trim()) {
      Alert.alert('Required', 'Please type in your concerns before submitting.');
      return;
    }

    try {
      setSubmitting(true);
      // TODO: Add API call to submit concern
      // await submitConcern(appointmentId, concernText);

      // Navigate to success screen
      navigation.replace('FeedbackSuccess');
    } catch (error) {
      console.log('Error submitting concern:', error);
      Alert.alert('Error', 'Failed to submit your concern. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader
        title="Customer Feedback"
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          <TextInput
            style={styles.textInput}
            value={concernText}
            onChangeText={setConcernText}
            placeholder="Type in your concerns here. This helps us better understand and prepare for your upcoming session."
            placeholderTextColor={colors.tertiary}
            multiline
            numberOfLines={10}
            textAlignVertical="top"
            autoFocus={false}
          />
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.7}
          >
            <BodyText style={styles.submitButtonText}>
              {submitting ? 'Submitting...' : 'Click to Submit'}
            </BodyText>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Close button in top right */}
      <TouchableOpacity
        style={styles.closeButton}
        onPress={() => navigation.goBack()}
        activeOpacity={0.7}
      >
        <View style={styles.closeButtonInner}>
          <Ionicons name="close" size={20} color={colors.primary} />
        </View>
      </TouchableOpacity>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 32,
  },
  content: {
    flex: 1,
    marginBottom: 20,
  },
  textInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    fontSize: 14,
    fontFamily: fonts.dmSans.regular,
    color: colors.primary,
    minHeight: 300,
    borderWidth: 1,
    borderColor: 'rgba(231, 234, 235, 0.5)',
  },
  buttonContainer: {
    marginTop: 'auto',
  },
  submitButton: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: colors.primary,
    fontSize: 16,
    fontFamily: fonts.dmSans.semi,
    fontWeight: '600',
    marginBottom: 0,
  },
  closeButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
  },
  closeButtonInner: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default YourConcernScreen;
