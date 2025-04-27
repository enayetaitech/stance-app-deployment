import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { FontAwesome6, Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { DOCTOR_IMAGE, SAMPLE_EXERCISES } from '../../utils/constants';
import DashedDivider from '../ui-atoms/Divider';
import RPEScale from './RPEScale';
import { fonts } from '../../theme/fonts';

const AppointmentDetailsSheet = ({ event, onClose }) => {
  const { appointment } = event;
  const STATUS_COLORS = {
    BOOKED: '#DEF1F7',
    TOKEN_PAID: '#DEF1F7',
    INVOICE_GENERATED: '#DEF1F7',
    CANCELLED: '#F7E6DE',
    PAID: '#FFFFFF',
    VISITED: '#FFFFFF',
  };

  return (
    <View style={[twStyles["p-20"]]}>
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

      <DashedDivider style={[twStyles["mb-8"], twStyles["mt-12"]]} />

      <RPEScale value={appointment?.rpe ?? 4} />

      <DashedDivider />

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

      <DashedDivider style={[twStyles["mb-12"]]} />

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

    </View>
  );
};

export default AppointmentDetailsSheet; 