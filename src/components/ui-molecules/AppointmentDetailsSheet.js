import React, { useState } from 'react';
import { View, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import DashedDivider from '../ui-atoms/Divider';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import { SecondaryButton } from '../ui-atoms/Buttons';
import {
  AppointmentHeader,
  AppointmentDetails,
  AppointmentExercises,
  RPEScale,
} from './TimelineComponents';
import CancelAppointmentSheet from './CancelAppointmentSheet';
import { cancelAppointment } from '../../utils/network';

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
  const { appointment } = event;
  const [isCancelSheetVisible, setCancelSheetVisible] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const isEditable = EDITABLE_STATUSES.includes(appointment?.status);
  const isCancelled = appointment?.status === 'CANCELLED';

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
    <View style={[twStyles['p-20']]}>
      {/* Header with Edit Icon */}
      <View style={[twStyles.row, twStyles['justify-between'], twStyles['items-start']]}>
        <View style={{ flex: 1 }}>
          <AppointmentHeader appointment={appointment} event={event} searchTerm={searchTerm} />
        </View>
        {isEditable && (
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

      <DashedDivider style={[twStyles['mb-12']]} />

      <AppointmentExercises searchTerm={searchTerm} />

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
    </View>
  );
};

export default AppointmentDetailsSheet;
