import React from 'react';
import { View, Image } from 'react-native';
import { H3Text, BodyText, SmallText, H1Text } from '../ui-atoms/Typography';
import { FontAwesome6 } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { DOCTOR_IMAGE, SAMPLE_EXERCISES } from '../../utils/constants';
import { fonts } from '../../theme/fonts';
import Svg, { Rect, Circle, Text } from 'react-native-svg';

export const AppointmentHeader = ({ appointment, event }) => {
  return (
    <View style={[twStyles.row, twStyles["space-between"], twStyles["mb-24"]]}>
      <View style={[twStyles.row]}>
        <View style={{ height: 48, width: 48, overflow: 'hidden' }}>
          <Image
            source={{ uri: DOCTOR_IMAGE }}
            style={{ height: 48, width: 48, resizeMode: 'cover', borderRadius: 12 }}
          />
        </View>
        <View style={[twStyles["ml-12"]]}>
          <H3Text style={[twStyles["text-18"], { color: colors.primary }]}>
            {appointment?.treatment?.name || `Visit ${appointment?.status.toLowerCase()}`}
          </H3Text>
          <View style={[twStyles.row, twStyles["items-center"], twStyles["mt-4"]]}>
            <FontAwesome6 name="calendar-days" size={10} color={colors.tertiary} />
            <SmallText style={[{ color: colors.tertiary, marginLeft: 4, marginRight: 24 }]}>
              {new Date(event?.startTime).toLocaleString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
              })}
            </SmallText>
            <FontAwesome6 name="user-doctor" size={10} color={colors.tertiary} />
            <SmallText style={[{ color: colors.tertiary, marginLeft: 4, marginRight: 12 }]}>
              {appointment?.consultant?.profileData?.firstName + ' ' + appointment?.consultant?.profileData?.lastName || 'No doctor assigned'}
            </SmallText>
          </View>
        </View>
      </View>
    </View>
  );
};

export const AppointmentDetails = ({ appointment }) => {
  return (
    <>
      <View style={[twStyles.row, twStyles["flex-wrap"], twStyles["space-between"], twStyles["mb-8"]]}>
        <View style={[twStyles["basis-1/2"], twStyles["mb-10"]]}>
          <SmallText style={[twStyles["text-12"], { color: colors.disabledText, marginBottom: 4 }]}>
            Consultant
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {appointment?.consultant 
              ? `${appointment?.consultant?.profileData?.firstName} ${appointment?.consultant?.profileData?.lastName}`
              : 'No doctor assigned'
            }
          </BodyText>
        </View>
        <View style={[twStyles["basis-1/2"], twStyles["mb-10"]]}>
          <SmallText style={[twStyles["text-12"], { color: colors.disabledText, marginBottom: 4 }]}>
            Duration
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {appointment?.treatment?.duration || '60'} mins
          </BodyText>
        </View>
        <View style={[twStyles["basis-1/2"], twStyles["mb-10"]]}>
          <SmallText style={[twStyles["text-12"], { color: colors.disabledText, marginBottom: 4 }]}>
            Type
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {appointment?.medium === 'ONLINE' ? 'Online' : 'In Clinic'}
          </BodyText>
        </View>
        <View style={[twStyles["basis-1/2"], twStyles["mb-10"]]}>
          <SmallText style={[twStyles["text-12"], { color: colors.disabledText, marginBottom: 4 }]}>
            Status
          </SmallText>
          <BodyText style={{ color: colors.primary }}>
            {appointment?.status}
          </BodyText>
        </View>
      </View>
    </>
  );
};

export const AppointmentExercises = () => {
  return (
    <>
      <SmallText style={[twStyles["text-12"], { color: colors.disabledText, marginBottom: 4 }]}>
        Exercises
      </SmallText>

      {SAMPLE_EXERCISES.map((exercise, index) => (
        <View key={index} style={[twStyles.row, twStyles["flex-wrap"], twStyles["space-between"], twStyles["mb-12"]]}>
          <View style={[twStyles["basis-1/2"]]}>
            <SmallText style={[{ fontFamily: fonts.dmSans.semi, color: colors.primary }]}>
              {exercise.name}
            </SmallText>
          </View>
          <View style={[twStyles["basis-1/2"]]}>
            <SmallText style={[twStyles["text-right"], { fontFamily: fonts.dmSans.semi, color: colors.primary }]}>
              {exercise.weight}
            </SmallText>
          </View>
        </View>
      ))}
    </>
  );
};

export const RPEScale = ({ value = 4 }) => {
  return (
    <View style={[twStyles["mb-8"]]}>
      <SmallText style={[twStyles["text-12"], { color: colors.disabledText }]}>R.P.E</SmallText>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <H3Text style={{ fontSize: 20, lineHeight: 24 }}>
          {value}
        </H3Text>
        <View style={{ flex: 1 }}>
          {/* SVG Bar Chart */}
          <Svg width="100%" height={32} viewBox="0 0 240 32">
            {/* Background bar */}
            <Rect x="0" y="14" width="240" height="4" rx="2" fill="#E6EEF2" />
            {/* Highlighted RPE bar */}
            <Rect x="0" y="14" width={value * 24} height="4" rx="2" fill={colors.primary} />
            {/* Dashed area for 5-7 */}
            <Rect x={5*24} y="14" width={2*24} height="4" rx="2" fill="#BFD8E6" fillOpacity="0.5" />
            {/* RPE value marker */}
            <Circle cx={value * 24} cy="16" r="8" fill="#fff" stroke={colors.primary} strokeWidth="2" />
            <Text x={value * 24} y="21" textAnchor="middle" fontSize="12" fontWeight="bold" fill={colors.primary}>
              {value}
            </Text>
            {/* Labels */}
            <Text x="0" y="30" fontSize="10" fill="#A0A0A0">0</Text>
            <Text x="120" y="30" fontSize="10" fill="#A0A0A0">5</Text>
            <Text x="168" y="30" fontSize="10" fill="#A0A0A0">7</Text>
            <Text x="240" y="30" fontSize="10" fill="#A0A0A0" textAnchor="end">10</Text>
          </Svg>
        </View>
      </View>
    </View>
  );
}; 