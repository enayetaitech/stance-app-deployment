import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';
import { executeQuery, executeMutation } from '../../../utils/network';
import { GET_USER, CREATE_APPOINTMENT_MUTATION, SEND_APPOINTMENT_EMAIL_MUTATION } from '../../../utils/queries';
import AsyncStorage from '@react-native-async-storage/async-storage';

const InPersonConfirmationStep = ({ bookingData, onConfirm, onProceedToPayment, onBack }) => {
  const [patientData, setPatientData] = useState(null);
  const [consultantData, setConsultantData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load patient data
      if (bookingData.patientId) {
        const patientResult = await executeQuery(GET_USER, { userId: bookingData.patientId });
        if (patientResult?.user) {
          setPatientData(patientResult.user);
        }
      }

      // Load consultant data
      if (bookingData.consultantId) {
        const consultantResult = await executeQuery(GET_USER, { userId: bookingData.consultantId });
        if (consultantResult?.user) {
          setConsultantData(consultantResult.user);
        }
      }
    } catch (err) {
      console.error('Error loading confirmation data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    // For new users, proceed to payment step instead of creating appointment directly
    if (bookingData.isNewUser && onProceedToPayment) {
      onProceedToPayment();
      return;
    }

    // For repeat users, create appointment directly (no payment required)
    try {
      setIsCreating(true);
      setError(null);

      // Get auth token
      const token = await AsyncStorage.getItem('authToken');

      // Parse the time slot to create start/end timestamps
      const startTimeDate = new Date(bookingData.selectedTimeSlot.startTimeRaw);
      const endTimeDate = new Date(bookingData.selectedTimeSlot.endTimeRaw);

      const appointmentInput = {
        patient: bookingData.patientId,
        consultant: bookingData.consultantId || null,
        treatment: bookingData.serviceId,
        medium: 'IN_PERSON',
        notes: '',
        center: bookingData.centerId,
        category: 'WEBSITE',
        status: 'BOOKED',
        visitType: 'FOLLOW_UP',
        event: {
          startTime: startTimeDate.getTime(),
          endTime: endTimeDate.getTime(),
        },
      };

      const result = await executeMutation(
        CREATE_APPOINTMENT_MUTATION,
        { input: appointmentInput },
        { token },
      );

      if (result?.createAppointment?._id) {
        const appointmentId = result.createAppointment._id;

        // Send confirmation email to patient (non-blocking)
        if (patientData?.email) {
          const patientName =
            patientData?.profileData
              ? `${patientData.profileData.firstName || ''} ${patientData.profileData.lastName || ''}`.trim()
              : '';
          const timeSlot = bookingData.selectedTimeSlot;
          try {
            await executeMutation(
              SEND_APPOINTMENT_EMAIL_MUTATION,
              {
                input: {
                  email: patientData.email,
                  patientName: patientName || 'Patient',
                  date: bookingData.selectedDate,
                  time: timeSlot.displayTime,
                  centerName: bookingData.centerName || 'Stance Health',
                  centerAddress: bookingData.centerAddress || '',
                  centerPhone: bookingData.centerPhone || '',
                  treatmentName: bookingData.serviceName || 'In Person Consultation',
                  amount: bookingData.servicePrice || 0,
                  centerLocation: bookingData.centerLocation || '',
                  startDateTime: timeSlot.startTimeRaw,
                  endDateTime: timeSlot.endTimeRaw,
                  isOnlineAssessment: false,
                  meetingLink: '',
                },
              },
              { token },
            );
          } catch (emailErr) {
            console.error('Error sending confirmation email:', emailErr);
          }
        }

        onConfirm(appointmentId);
      } else {
        throw new Error('Failed to create appointment');
      }
    } catch (err) {
      console.error('Error creating appointment:', err);
      setError('Failed to create booking. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const patientName = patientData?.profileData
    ? `${patientData.profileData.firstName || ''} ${patientData.profileData.lastName || ''}`.trim()
    : '';
  const consultantName = consultantData?.profileData
    ? `${consultantData.profileData.firstName || ''} ${consultantData.profileData.lastName || ''}`.trim()
    : bookingData.consultantName || '';

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <BodyText style={styles.loadingText}>Loading details...</BodyText>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Patient Details */}
          <View style={styles.card}>
            <H3Text style={styles.cardTitle}>Patient Details</H3Text>
            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <SmallText style={styles.detailLabel}>Name</SmallText>
              <BodyText style={styles.detailValue}>{patientName || 'Not available'}</BodyText>
            </View>

            <View style={styles.detailRow}>
              <SmallText style={styles.detailLabel}>Phone</SmallText>
              <BodyText style={styles.detailValue}>{patientData?.phone || 'Not available'}</BodyText>
            </View>

            {patientData?.email && (
              <View style={styles.detailRow}>
                <SmallText style={styles.detailLabel}>Email</SmallText>
                <BodyText style={styles.detailValue}>{patientData.email}</BodyText>
              </View>
            )}
          </View>

          {/* Session Details */}
          <View style={styles.card}>
            <H3Text style={styles.cardTitle}>Session Details</H3Text>
            <View style={styles.divider} />

            <View style={styles.detailRow}>
              <SmallText style={styles.detailLabel}>Location</SmallText>
              <View>
                <BodyText style={styles.detailValueBold}>{bookingData.centerName}</BodyText>
                <SmallText style={styles.detailSubtext}>In Person Consultation</SmallText>
              </View>
            </View>

            {consultantName && (
              <View style={styles.detailRow}>
                <SmallText style={styles.detailLabel}>Consultant</SmallText>
                <BodyText style={styles.detailValue}>{consultantName}</BodyText>
              </View>
            )}

            <View style={styles.detailRow}>
              <SmallText style={styles.detailLabel}>Date & Time</SmallText>
              <BodyText style={styles.detailValue}>
                {bookingData.selectedDate}, {bookingData.selectedTimeSlot.displayTime}
              </BodyText>
            </View>

            <View style={styles.detailRow}>
              <SmallText style={styles.detailLabel}>Service</SmallText>
              <BodyText style={styles.detailValue}>{bookingData.serviceName}</BodyText>
            </View>

            {bookingData.isNewUser && bookingData.servicePrice > 0 && (
              <View style={styles.detailRow}>
                <SmallText style={styles.detailLabel}>Amount</SmallText>
                <BodyText style={styles.detailValueBold}>{'\u20B9'}{bookingData.servicePrice}</BodyText>
              </View>
            )}
          </View>

          {error && (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle" size={20} color="#EF4444" />
              <BodyText style={styles.errorText}>{error}</BodyText>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <PrimaryButton
          title={
            bookingData.isNewUser
              ? 'Proceed to Payment'
              : isCreating
                ? 'Creating Booking...'
                : 'Confirm Booking'
          }
          onPress={handleConfirm}
          disabled={isCreating}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: colors.secondary,
  },
  content: {
    padding: 16,
    paddingBottom: 120,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginBottom: 16,
  },
  detailRow: {
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
    marginBottom: 6,
  },
  detailValue: {
    fontSize: 14,
    color: colors.primary,
  },
  detailValueBold: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  detailSubtext: {
    fontSize: 12,
    color: colors.secondary,
    marginTop: 2,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  errorText: {
    flex: 1,
    marginLeft: 8,
    color: '#EF4444',
    fontSize: 14,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    padding: 16,
    paddingBottom: 32,
  },
});

export default InPersonConfirmationStep;
