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

const sectionLabelStyle = { color: colors.disabledText, fontSize: 12, marginBottom: 8 };
const fieldLabelStyle = { color: colors.disabledText, fontSize: 11, marginBottom: 2 };
const fieldValueStyle = { color: colors.primary, fontSize: 13 };

const ReportSection = ({ title, content }) => (
  <View style={{ marginBottom: 8 }}>
    <SmallText style={sectionLabelStyle}>{title}</SmallText>
    <BodyText style={fieldValueStyle}>{content}</BodyText>
  </View>
);

const AppointmentDetailsSheet = ({
  event,
  onClose,
  searchTerm = '',
  onEdit,
  onCancelSuccess,
  navigation,
  reportData,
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

      <RPEScale value={reportData?.rpe ?? null} />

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

      {/* Exercises Section */}
      <DashedDivider style={[twStyles['mb-12']]} />
      <AppointmentExercises searchTerm={searchTerm} exercises={reportData?.exercises} />

      {/* Advice */}
      {reportData?.advice ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <ReportSection title="Advice" content={reportData.advice} />
        </>
      ) : null}

      {/* Clinical Details */}
      {reportData?.clinicalDetails && (reportData.clinicalDetails.chiefComplaints || reportData.clinicalDetails.clientHistory || reportData.clinicalDetails.duration) ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <SmallText style={sectionLabelStyle}>Clinical Details</SmallText>
          {reportData.clinicalDetails.chiefComplaints ? (
            <View style={{ marginBottom: 8 }}>
              <SmallText style={fieldLabelStyle}>Chief Complaints</SmallText>
              <BodyText style={fieldValueStyle}>{reportData.clinicalDetails.chiefComplaints}</BodyText>
            </View>
          ) : null}
          {reportData.clinicalDetails.clientHistory ? (
            <View style={{ marginBottom: 8 }}>
              <SmallText style={fieldLabelStyle}>Client History</SmallText>
              <BodyText style={fieldValueStyle}>{reportData.clinicalDetails.clientHistory}</BodyText>
            </View>
          ) : null}
          {reportData.clinicalDetails.duration ? (
            <View style={{ marginBottom: 8 }}>
              <SmallText style={fieldLabelStyle}>Duration</SmallText>
              <BodyText style={fieldValueStyle}>{reportData.clinicalDetails.duration}</BodyText>
            </View>
          ) : null}
        </>
      ) : null}

      {/* Subjective Assessment */}
      {reportData?.subjectiveAssessment?.assessment ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <ReportSection title="Subjective Assessment" content={reportData.subjectiveAssessment.assessment} />
        </>
      ) : null}

      {/* Objective Assessment - Tests */}
      {reportData?.objectiveAssessment?.tests?.length > 0 ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <SmallText style={sectionLabelStyle}>Objective Assessment</SmallText>
          {reportData.objectiveAssessment.tests.map((test, idx) => (
            <View key={idx} style={{ marginBottom: 8, paddingLeft: 4 }}>
              <SmallText style={{ fontFamily: fonts.dmSans.semi, color: colors.primary, fontSize: 13 }}>
                {test.testName}{test.unitName ? ` (${test.unitName})` : ''}
              </SmallText>
              <View style={[twStyles.row, { marginTop: 2 }]}>
                {test.value ? <SmallText style={fieldValueStyle}>Value: {test.value}  </SmallText> : null}
                {test.left ? <SmallText style={fieldValueStyle}>L: {test.left}  </SmallText> : null}
                {test.right ? <SmallText style={fieldValueStyle}>R: {test.right}  </SmallText> : null}
              </View>
              {test.comments ? <SmallText style={{ color: colors.tertiary, fontSize: 11 }}>{test.comments}</SmallText> : null}
            </View>
          ))}
        </>
      ) : null}

      {/* Provisional Diagnosis */}
      {reportData?.provisionalDiagnosis?.diagnosis ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <ReportSection title="Provisional Diagnosis" content={reportData.provisionalDiagnosis.diagnosis} />
        </>
      ) : null}

      {/* Goals */}
      {(reportData?.subjectiveGoals?.length > 0 || reportData?.objectiveGoals?.length > 0) ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <SmallText style={sectionLabelStyle}>Goals</SmallText>
          {reportData.subjectiveGoals?.map((goal, idx) => (
            <View key={`sg-${idx}`} style={{ marginBottom: 8, paddingLeft: 4 }}>
              <BodyText style={fieldValueStyle}>{goal.goal}</BodyText>
              {goal.targetDate ? (
                <SmallText style={{ color: colors.tertiary, fontSize: 11 }}>
                  Target: {new Date(goal.targetDate).toLocaleDateString()}
                </SmallText>
              ) : null}
            </View>
          ))}
          {reportData.objectiveGoals?.map((goal, idx) => (
            <View key={`og-${idx}`} style={{ marginBottom: 8, paddingLeft: 4 }}>
              <SmallText style={{ fontFamily: fonts.dmSans.semi, color: colors.primary, fontSize: 13 }}>
                {goal.goalName}{goal.unitName ? ` (${goal.unitName})` : ''}
              </SmallText>
              <View style={[twStyles.row, { marginTop: 2 }]}>
                {goal.value ? <SmallText style={fieldValueStyle}>Value: {goal.value}  </SmallText> : null}
                {goal.goalCategory ? <SmallText style={fieldValueStyle}>Category: {goal.goalCategory}  </SmallText> : null}
              </View>
              {goal.targetDate ? (
                <SmallText style={{ color: colors.tertiary, fontSize: 11 }}>
                  Target: {new Date(goal.targetDate).toLocaleDateString()}
                </SmallText>
              ) : null}
            </View>
          ))}
        </>
      ) : null}

      {/* Recommendations */}
      {reportData?.recommendations && (reportData.recommendations.sessionType || reportData.recommendations.frequency || reportData.recommendations.sessionCount) ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <SmallText style={sectionLabelStyle}>Recommendations</SmallText>
          <View style={[twStyles.row, twStyles['flex-wrap'], { marginBottom: 8 }]}>
            {reportData.recommendations.sessionType ? (
              <View style={[twStyles['basis-1/2'], { marginBottom: 8 }]}>
                <SmallText style={fieldLabelStyle}>Session Type</SmallText>
                <BodyText style={fieldValueStyle}>{reportData.recommendations.sessionType}</BodyText>
              </View>
            ) : null}
            {reportData.recommendations.frequency ? (
              <View style={[twStyles['basis-1/2'], { marginBottom: 8 }]}>
                <SmallText style={fieldLabelStyle}>Frequency</SmallText>
                <BodyText style={fieldValueStyle}>{reportData.recommendations.frequency}</BodyText>
              </View>
            ) : null}
            {reportData.recommendations.sessionCount ? (
              <View style={[twStyles['basis-1/2'], { marginBottom: 8 }]}>
                <SmallText style={fieldLabelStyle}>Session Count</SmallText>
                <BodyText style={fieldValueStyle}>{reportData.recommendations.sessionCount}</BodyText>
              </View>
            ) : null}
          </View>
        </>
      ) : null}

      {/* Doctor's Note */}
      {reportData?.doctorsNote ? (
        <>
          <DashedDivider style={[twStyles['mb-12']]} />
          <ReportSection title="Doctor's Note" content={reportData.doctorsNote} />
        </>
      ) : null}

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
