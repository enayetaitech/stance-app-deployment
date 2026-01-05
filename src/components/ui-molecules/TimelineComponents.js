import React from 'react';
import { View, Image, TouchableOpacity } from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { DOCTOR_IMAGE, SAMPLE_EXERCISES } from '../../utils/constants';
import { fonts } from '../../theme/fonts';
import Svg, { Rect, Circle, Text } from 'react-native-svg';
import { AppointmentStatus } from '../../generated/graphql';
import { downloadReportPDF } from '../../utils/download';

const STATUS_COLORS = {
  [AppointmentStatus.Booked]: '#DEF1F7',
  [AppointmentStatus.TokenPaid]: '#DEF1F7',
  [AppointmentStatus.InvoiceGenerated]: '#DEF1F7',
  [AppointmentStatus.Cancelled]: '#F7E6DE',
  [AppointmentStatus.Paid]: '#FFFFFF',
  [AppointmentStatus.Visited]: '#FFFFFF',
};

const highlightText = (text, searchTerm) => {
  if (!searchTerm || !text) return text;

  const parts = text.split(new RegExp(`(${searchTerm})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === searchTerm.toLowerCase() ? (
      <SmallText key={i} style={{ backgroundColor: '#FFFF00', fontSize: 12 }}>
        {part}
      </SmallText>
    ) : (
      part
    ),
  );
};

const getStatusStyles = (status) => ({
  backgroundColor: STATUS_COLORS[status] || '#FFFFFF',
  borderColor: colors.borderGradient.start,
});

const getAppointmentTitle = (appointment) => {
  const rawName = appointment?.treatment?.name;

  // If the backend sends a proper string, use it directly
  if (typeof rawName === 'string') {
    return rawName;
  }

  // If the backend sends an object (which React would render as [object Object]),
  // try a few sensible fallbacks before giving up.
  if (rawName && typeof rawName === 'object') {
    if (typeof rawName.label === 'string') {
      return rawName.label;
    }
    if (typeof rawName.name === 'string') {
      return rawName.name;
    }
  }

  // Final fallback – generic title based on status
  const statusText =
    (typeof appointment?.status === 'string' && appointment.status.toLowerCase()) || 'booked';
  return `Visit ${statusText}`;
};

export const AppointmentCard = ({ event, onPress, showDate = false, searchTerm = '' }) => {
  const appointment = event.appointment;
  const appointmentDateMs = event?.startTime ?? appointment?.event?.startTime ?? event?.createdAt;
  return (
    <TouchableOpacity
      style={[styles.appointmentCard, getStatusStyles(appointment.status)]}
      onPress={() => onPress(event)}
    >
      {showDate && (
        <SmallText style={styles.date}>
          {new Date(appointmentDateMs).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })}
        </SmallText>
      )}
      <View style={styles.appointmentHeader}>
        <H3Text style={{ fontSize: 12 }}>
          {highlightText(getAppointmentTitle(appointment), searchTerm)}
        </H3Text>
        <View style={[twStyles.row, twStyles['items-center']]}>
          {appointment?.report?.pdf && (
            <TouchableOpacity
              onPress={(e) => {
                e.stopPropagation();
                const reportSeqNo = appointment.report?.seqNo || 'report';
                const fileName = `report-${reportSeqNo}-${new Date(appointmentDateMs).toISOString().split('T')[0]}.pdf`;
                downloadReportPDF(appointment.report.pdf, fileName);
              }}
              style={{ marginRight: 8, padding: 4 }}
            >
              <Ionicons name="download-outline" size={16} color={colors.primary} />
            </TouchableOpacity>
          )}
          {appointment.status !== AppointmentStatus.Cancelled && (
            <TouchableOpacity>
              <Ionicons name="chevron-forward" size={12} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View style={[twStyles.row, twStyles['space-between']]}>
        {appointment?.consultant ? (
          <SmallText style={{ fontSize: 11 }}>
            {highlightText(
              `${appointment?.consultant?.profileData?.firstName} ${appointment?.consultant?.profileData?.lastName}`,
              searchTerm,
            )}
          </SmallText>
        ) : (
          <SmallText style={{ fontSize: 11 }}>• No doctor assigned</SmallText>
        )}
        <SmallText style={{ fontSize: 11 }}>
          • {appointment?.treatment?.duration || '60'} mins
        </SmallText>
        <SmallText style={{ fontSize: 11 }}>
          • {appointment?.medium === 'ONLINE' ? 'online' : 'in clinic'}
        </SmallText>
      </View>
    </TouchableOpacity>
  );
};

export const AppointmentHeader = ({ appointment, event, searchTerm = '' }) => {
  return (
    <View style={[twStyles.row, twStyles['space-between'], twStyles['mb-24']]}>
      <View style={[twStyles.row]}>
        <View style={{ height: 48, width: 48, overflow: 'hidden' }}>
          <Image
            source={{ uri: DOCTOR_IMAGE }}
            style={{ height: 48, width: 48, resizeMode: 'cover', borderRadius: 12 }}
          />
        </View>
        <View style={[twStyles['ml-12']]}>
          <H3Text style={[twStyles['text-18'], { color: colors.primary }]}>
            {highlightText(getAppointmentTitle(appointment), searchTerm)}
          </H3Text>
          <View style={[twStyles.row, twStyles['items-center'], twStyles['mt-4']]}>
            <FontAwesome6 name="calendar-days" size={10} color={colors.tertiary} />
            <SmallText style={[{ color: colors.tertiary, marginLeft: 4, marginRight: 24 }]}>
              {new Date(event?.startTime).toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              })}
            </SmallText>
            <FontAwesome6 name="user-doctor" size={10} color={colors.tertiary} />
            <SmallText style={[{ color: colors.tertiary, marginLeft: 4, marginRight: 12 }]}>
              {highlightText(
                appointment?.consultant?.profileData?.firstName +
                  ' ' +
                  appointment?.consultant?.profileData?.lastName || 'No doctor assigned',
                searchTerm,
              )}
            </SmallText>
          </View>
        </View>
      </View>
    </View>
  );
};

export const AppointmentDetails = ({ appointment, searchTerm = '' }) => {
  return (
    <>
      <View
        style={[twStyles.row, twStyles['flex-wrap'], twStyles['space-between'], twStyles['mb-8']]}
      >
        <View style={[twStyles['basis-1/2'], twStyles['mb-10']]}>
          <SmallText style={[twStyles['text-12'], { color: colors.disabledText, marginBottom: 4 }]}>
            Consultant
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {highlightText(
              appointment?.consultant
                ? `${appointment?.consultant?.profileData?.firstName} ${appointment?.consultant?.profileData?.lastName}`
                : 'No doctor assigned',
              searchTerm,
            )}
          </BodyText>
        </View>
        <View style={[twStyles['basis-1/2'], twStyles['mb-10']]}>
          <SmallText style={[twStyles['text-12'], { color: colors.disabledText, marginBottom: 4 }]}>
            Duration
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {highlightText(`${appointment?.treatment?.duration || '60'} mins`, searchTerm)}
          </BodyText>
        </View>
        <View style={[twStyles['basis-1/2'], twStyles['mb-10']]}>
          <SmallText style={[twStyles['text-12'], { color: colors.disabledText, marginBottom: 4 }]}>
            Type
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {highlightText(appointment?.medium === 'ONLINE' ? 'Online' : 'In Clinic', searchTerm)}
          </BodyText>
        </View>
        <View style={[twStyles['basis-1/2'], twStyles['mb-10']]}>
          <SmallText style={[twStyles['text-12'], { color: colors.disabledText, marginBottom: 4 }]}>
            Status
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {highlightText(appointment?.status, searchTerm)}
          </BodyText>
        </View>
      </View>
    </>
  );
};

export const AppointmentExercises = ({ searchTerm = '', exercises = SAMPLE_EXERCISES }) => {
  // Don't render if no exercises available
  if (!exercises || exercises.length === 0) {
    return null;
  }

  return (
    <>
      <SmallText style={[twStyles['text-12'], { color: colors.disabledText, marginBottom: 4 }]}>
        Exercises
      </SmallText>

      {exercises.map((exercise, index) => (
        <View
          key={index}
          style={[
            twStyles.row,
            twStyles['flex-wrap'],
            twStyles['space-between'],
            twStyles['mb-12'],
          ]}
        >
          <View style={[twStyles['basis-1/2']]}>
            <SmallText style={[{ fontFamily: fonts.dmSans.semi, color: colors.primary }]}>
              {highlightText(exercise.name, searchTerm)}
            </SmallText>
          </View>
          <View style={[twStyles['basis-1/2']]}>
            <SmallText
              style={[
                twStyles['text-right'],
                { fontFamily: fonts.dmSans.semi, color: colors.primary },
              ]}
            >
              {highlightText(exercise.weight, searchTerm)}
            </SmallText>
          </View>
        </View>
      ))}
    </>
  );
};

export const RPEScale = ({ value = 4 }) => {
  return (
    <View style={[twStyles['mb-8']]}>
      <SmallText style={[twStyles['text-12'], { color: colors.disabledText }]}>R.P.E</SmallText>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <H3Text style={{ fontSize: 20, lineHeight: 24 }}>{value}</H3Text>
        <View style={{ flex: 1 }}>
          {/* SVG Bar Chart */}
          <Svg width="100%" height={32} viewBox="0 0 240 32">
            {/* Background bar */}
            <Rect x="0" y="14" width="240" height="4" rx="2" fill="#E6EEF2" />
            {/* Highlighted RPE bar */}
            <Rect x="0" y="14" width={value * 24} height="4" rx="2" fill={colors.primary} />
            {/* Dashed area for 5-7 */}
            <Rect
              x={5 * 24}
              y="14"
              width={2 * 24}
              height="4"
              rx="2"
              fill="#BFD8E6"
              fillOpacity="0.5"
            />
            {/* RPE value marker */}
            <Circle
              cx={value * 24}
              cy="16"
              r="8"
              fill="#fff"
              stroke={colors.primary}
              strokeWidth="2"
            />
            <Text
              x={value * 24}
              y="21"
              textAnchor="middle"
              fontSize="12"
              fontWeight="bold"
              fill={colors.primary}
            >
              {value}
            </Text>
            {/* Labels */}
            <Text x="0" y="30" fontSize="10" fill="#A0A0A0">
              0
            </Text>
            <Text x="120" y="30" fontSize="10" fill="#A0A0A0">
              5
            </Text>
            <Text x="168" y="30" fontSize="10" fill="#A0A0A0">
              7
            </Text>
            <Text x="240" y="30" fontSize="10" fill="#A0A0A0" textAnchor="end">
              10
            </Text>
          </Svg>
        </View>
      </View>
    </View>
  );
};

export const TimelineItem = ({ event, onPress, isLastItem, searchTerm = '' }) => {
  const appointmentDateMs =
    event?.startTime ?? event?.appointment?.event?.startTime ?? event?.createdAt;
  return (
    <View style={styles.timelineItem}>
      <View style={styles.dateColumn}>
        <SmallText style={styles.date}>
          {new Date(appointmentDateMs).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
          })}
        </SmallText>
        {!isLastItem && <View style={[styles.timelineLine]} />}
      </View>
      <View style={styles.appointmentColumn}>
        <AppointmentCard event={event} onPress={onPress} searchTerm={searchTerm} />
      </View>
    </View>
  );
};

const styles = {
  appointmentCard: {
    backgroundColor: colors.white,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.disabled,
  },
  appointmentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  dateColumn: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 4,
  },
  date: {
    color: colors.disabledText,
    fontSize: 11,
  },
  timelineLine: {
    flex: 1,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: colors.disabled,
    backgroundColor: colors.disabled,
    marginTop: 4,
  },
  appointmentColumn: {
    flex: 1,
    paddingLeft: 16,
  },
};
