import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

// Cancellation reasons from backend enum
const CANCELLATION_REASONS = [
  { value: 'PATIENT_REQUEST', label: 'Patient Request' },
  { value: 'PATIENT_NO_SHOW', label: 'Patient No Show' },
  { value: 'PATIENT_ILLNESS', label: 'Patient Illness' },
  { value: 'CONSULTANT_UNAVAILABLE', label: 'Consultant Unavailable' },
  { value: 'TREATMENT_NOT_NEEDED', label: 'Treatment Not Needed' },
  { value: 'REFERRED_ELSEWHERE', label: 'Referred Elsewhere' },
];

const CancelAppointmentSheet = ({ isVisible, onClose, onConfirm, isLoading = false }) => {
  const [selectedReason, setSelectedReason] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  const handleConfirm = () => {
    if (!selectedReason) {
      setError('Please select a reason for cancellation');
      return;
    }
    onConfirm(selectedReason, note);
  };

  const handleClose = () => {
    setSelectedReason('');
    setNote('');
    setError('');
    onClose();
  };

  if (!isVisible) return null;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}
      >
        <Pressable style={styles.overlay} onPress={handleClose} />
        <View style={styles.sheetContainer}>
          <LinearGradient
            colors={[colors.backgroundGradient.start, colors.backgroundGradient.end]}
            style={styles.gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.handle} />
            </View>
            <View style={styles.titleRow}>
              <H3Text style={styles.title}>Cancel Appointment</H3Text>
              <TouchableOpacity onPress={handleClose} disabled={isLoading}>
                <Ionicons name="close" size={24} color={colors.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
              {/* Reason Selection */}
              <BodyText style={styles.label}>Reason for Cancellation *</BodyText>
              <View style={styles.reasonsContainer}>
                {CANCELLATION_REASONS.map((reason) => (
                  <TouchableOpacity
                    key={reason.value}
                    style={[
                      styles.reasonOption,
                      selectedReason === reason.value && styles.reasonOptionSelected,
                    ]}
                    onPress={() => {
                      setSelectedReason(reason.value);
                      setError('');
                    }}
                    disabled={isLoading}
                  >
                    <View style={styles.radioOuter}>
                      {selectedReason === reason.value && <View style={styles.radioInner} />}
                    </View>
                    <BodyText
                      style={[
                        styles.reasonText,
                        selectedReason === reason.value && styles.reasonTextSelected,
                      ]}
                    >
                      {reason.label}
                    </BodyText>
                  </TouchableOpacity>
                ))}
              </View>

              {error ? <SmallText style={styles.errorText}>{error}</SmallText> : null}

              {/* Notes */}
              <BodyText style={[styles.label, { marginTop: 16 }]}>
                Additional Notes (Optional)
              </BodyText>
              <TextInput
                style={styles.textInput}
                placeholder="Enter any additional notes..."
                placeholderTextColor={colors.tertiary}
                value={note}
                onChangeText={setNote}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                editable={!isLoading}
              />

              {/* Buttons */}
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleClose}
                  disabled={isLoading}
                >
                  <BodyText style={styles.cancelButtonText}>Go Back</BodyText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.confirmButton, isLoading && styles.confirmButtonDisabled]}
                  onPress={handleConfirm}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator size="small" color={colors.white} />
                  ) : (
                    <BodyText style={styles.confirmButtonText}>Confirm Cancellation</BodyText>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </LinearGradient>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheetContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
    maxHeight: '80%',
  },
  gradient: {
    width: '100%',
    paddingBottom: 32,
  },
  header: {
    alignItems: 'center',
    paddingTop: 12,
    paddingBottom: 8,
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: '#D1D5DB',
    borderRadius: 2,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    color: colors.primary,
    fontFamily: fonts.dmSans.bold,
  },
  content: {
    paddingHorizontal: 20,
  },
  label: {
    fontSize: 14,
    color: colors.primary,
    fontFamily: fonts.dmSans.medium,
    marginBottom: 12,
  },
  reasonsContainer: {
    gap: 8,
  },
  reasonOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    backgroundColor: colors.white,
  },
  reasonOptionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.accent,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.primary,
  },
  reasonText: {
    fontSize: 14,
    color: colors.secondary,
    fontFamily: fonts.dmSans.regular,
  },
  reasonTextSelected: {
    color: colors.primary,
    fontFamily: fonts.dmSans.medium,
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    marginTop: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    borderRadius: 10,
    padding: 12,
    minHeight: 100,
    backgroundColor: colors.white,
    fontFamily: fonts.dmSans.regular,
    fontSize: 14,
    color: colors.primary,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
    paddingBottom: 16,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontFamily: fonts.dmSans.semi,
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 10,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmButtonDisabled: {
    opacity: 0.7,
  },
  confirmButtonText: {
    color: colors.white,
    fontSize: 14,
    fontFamily: fonts.dmSans.semi,
  },
});

export default CancelAppointmentSheet;
