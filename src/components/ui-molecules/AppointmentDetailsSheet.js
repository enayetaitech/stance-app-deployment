import React, { useState } from 'react';
import { View, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import DashedDivider from '../ui-atoms/Divider';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import {
  AppointmentHeader,
  AppointmentDetails,
  AppointmentExercises,
  RPEScale,
} from './TimelineComponents';
import CancelAppointmentSheet from './CancelAppointmentSheet';
import { cancelAppointment } from '../../utils/network';
import { downloadReportPDF } from '../../utils/download';

// Statuses that can be edited/cancelled (upcoming appointments)
const EDITABLE_STATUSES = ['BOOKED', 'TOKEN_PAID', 'INVOICE_GENERATED'];

const AppointmentDetailsSheet = ({
  event,
  onClose,
  searchTerm = '',
  onEdit,
  onCancelSuccess,
  navigation,
}) => {
  // Validate that event and appointment data exist
  if (!event || !event.appointment) {
    return (
      <View style={[twStyles['p-20'], twStyles.center]}>
        <BodyText style={{ color: colors.primary, textAlign: 'center' }}>
          Unable to load appointment details. Please try again.
        </BodyText>
      </View>
    );
  }

  const { appointment } = event;
  const [isCancelSheetVisible, setCancelSheetVisible] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const isEditable = appointment?.status && EDITABLE_STATUSES.includes(appointment.status);
  const isCancelled = appointment?.status === 'CANCELLED';
  const canEdit = isEditable || isCancelled;

  const handleEditPress = () => {
    if (onEdit) {
      onEdit(event);
    } else if (navigation) {
      onClose?.();
      navigation.navigate('AppointmentEdit', {
        event,
        appointment,
        onUpdateSuccess: onCancelSuccess, // Reuse the same callback for refresh
      });
    }
  };

  const handleCancelPress = () => {
    setCancelSheetVisible(true);
  };

  const handleCancelConfirm = async (cancellationReason, cancellationNote) => {
    if (!appointment?._id) {
      Alert.alert('Error', 'Invalid appointment data. Cannot cancel appointment.');
      return;
    }

    try {
      setIsCancelling(true);
      await cancelAppointment(appointment._id, cancellationReason, cancellationNote);
      setCancelSheetVisible(false);
      Alert.alert('Success', 'Appointment cancelled successfully');
      onCancelSuccess?.();
      onClose?.();
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      Alert.alert('Error', 'Failed to cancel appointment. Please try again.');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[twStyles['p-20']]} showsVerticalScrollIndicator={false}>
      {/* Header with Edit / Reschedule Icon */}
      <View style={[twStyles.row, twStyles['justify-between'], twStyles['items-start']]}>
        <View style={{ flex: 1 }}>
          <AppointmentHeader appointment={appointment} event={event} searchTerm={searchTerm} />
        </View>
        <View style={[twStyles.row, twStyles['items-center']]}>
          {appointment?.report?.pdf && (
            <TouchableOpacity
              onPress={() => {
                const reportSeqNo = appointment.report?.seqNo || 'report';
                const appointmentDate = event?.startTime ?? appointment?.event?.startTime ?? Date.now();
                const fileName = `report-${reportSeqNo}-${new Date(appointmentDate).toISOString().split('T')[0]}.pdf`;
                downloadReportPDF(appointment.report.pdf, fileName);
              }}
              style={{
                padding: 8,
                marginRight: 8,
                backgroundColor: colors.accent,
                borderRadius: 8,
              }}
            >
              <Ionicons name="download-outline" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
          {canEdit && (
            <TouchableOpacity
              onPress={handleEditPress}
              style={{
                padding: 8,
                marginLeft: 8,
                backgroundColor: colors.accent,
                borderRadius: 8,
              }}
            >
              <Ionicons name="pencil" size={20} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <DashedDivider style={[twStyles['mb-8'], twStyles['mt-12']]} />

      <RPEScale value={appointment?.rpe ?? 4} />

      <DashedDivider />

      <AppointmentDetails appointment={appointment} searchTerm={searchTerm} />

      {/* Cancellation Info (if cancelled) */}
      {isCancelled && (appointment?.cancellationReason || appointment?.cancellationNote) && (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <View
            style={{
              backgroundColor: colors.dangerBG,
              borderRadius: 8,
              padding: 12,
              marginBottom: 12,
            }}
          >
            <SmallText
              style={{
                color: colors.danger,
                fontFamily: fonts.dmSans.bold,
                marginBottom: 4,
              }}
            >
              Cancellation Details
            </SmallText>
            {appointment.cancellationReason && (
              <SmallText style={{ color: colors.danger, marginBottom: 2 }}>
                Reason: {appointment.cancellationReason.replace(/_/g, ' ')}
              </SmallText>
            )}
            {appointment.cancellationNote && (
              <SmallText style={{ color: colors.danger, marginBottom: 2 }}>
                Note: {appointment.cancellationNote}
              </SmallText>
            )}
            {appointment.cancelledAt && (
              <SmallText style={{ color: colors.danger }}>
                Cancelled on: {new Date(appointment.cancelledAt).toLocaleDateString()}
              </SmallText>
            )}
          </View>
        </>
      )}

      {/* Exercises Section (only show if exercises exist) */}
      {/* TODO: Replace with actual appointment exercises data when available, e.g., appointment.report?.records?.exercises */}
      {/* To hide exercises section when no exercises are available, pass exercises={[]} */}
      {(() => {
        // Get exercises from appointment data when available, otherwise use SAMPLE_EXERCISES default
        // Set to [] to hide the section when no exercises are available
        const exercises = undefined; // Replace with: appointment?.report?.records?.exercises || []

        // Check if exercises will be shown (undefined uses SAMPLE_EXERCISES, empty array hides it)
        const willShowExercises =
          exercises === undefined || (Array.isArray(exercises) && exercises.length > 0);

        if (!willShowExercises) {
          return null;
        }

        return (
          <>
            <DashedDivider style={[twStyles['mb-12']]} />
            <AppointmentExercises searchTerm={searchTerm} exercises={exercises} />
          </>
        );
      })()}

      {/* Cancel Button (only for editable appointments) */}
      {isEditable && (
        <View style={{ marginTop: 20 }}>
          <TouchableOpacity
            onPress={handleCancelPress}
            disabled={isCancelling}
            style={{
              backgroundColor: colors.dangerBG,
              borderRadius: 10,
              paddingVertical: 12,
              paddingHorizontal: 16,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: colors.danger,
            }}
          >
            {isCancelling ? (
              <ActivityIndicator size="small" color={colors.danger} />
            ) : (
              <BodyText
                style={{
                  color: colors.danger,
                  fontFamily: fonts.dmSans.semi,
                  fontSize: 16,
                }}
              >
                Cancel Appointment
              </BodyText>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Cancel Appointment Bottom Sheet */}
      <CancelAppointmentSheet
        isVisible={isCancelSheetVisible}
        onClose={() => setCancelSheetVisible(false)}
        onConfirm={handleCancelConfirm}
        isLoading={isCancelling}
      />
    </ScrollView>
  );
};

export default AppointmentDetailsSheet;
