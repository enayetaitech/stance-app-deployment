import React, { useState, useEffect } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { ContentContainer, Card } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton, SecondaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { getAppointmentById } from '../../utils/network';
import { formatDate } from '../../utils/date-utils';
import { fonts } from '../../theme/fonts';

const BookingDetailsScreen = ({ navigation, route }) => {
  const { appointmentId } = route.params;
  const [appointment, setAppointment] = useState(null);
  const [sessionDetails, setSessionDetails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const data = await getAppointmentById(appointmentId);
        setAppointment(data?.appointment || null);
      } catch (error) {
        console.error('Error fetching appointment:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [appointmentId]);

  useEffect(() => {
    setSessionDetails(
      appointment
        ? [
            {
              title: 'Session type',
              description: appointment.medium === 'IN_PERSON' ? 'In Person' : 'Online',
            },
            { title: 'Location', description: appointment.center?.name || 'Stance' },
            {
              title: 'Date & time',
              description: `${formatDate(appointment?.event?.startTime)} - ${formatDate(appointment?.event?.endTime).split('from')[1].trim()}`,
            },
          ]
        : [],
    );
  }, [appointment]);

  const handleConcern = () => {
    navigation.navigate('UserFeedback');
  };

  const thingsToBring = [
    {
      title: '',
      description: 'Workout clothes',
      leftElement: <Ionicons name="shirt-outline" size={14} color={colors.primary} />,
    },
    {
      title: '',
      description: 'Water bottle',
      leftElement: <Ionicons name="water-outline" size={14} color={colors.primary} />,
    },
    {
      title: '',
      description: 'Towel',
      leftElement: <Ionicons name="copy-outline" size={14} color={colors.primary} />,
    },
    {
      title: '',
      description: 'Yoga Mat',
      leftElement: <Ionicons name="bicycle-outline" size={14} color={colors.primary} />,
    },
  ];

  if (loading) {
    return (
      <GradientLayout>
        <ScreenHeader title="Booking Details" />
        <View style={twStyles['flex-1 justify-center items-center']}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <ScreenHeader title="Booking Confirmed" onBackPress={() => navigation.navigate('MainTabs')} />

      <ScrollView style={[twStyles.scrollContent]} showsVerticalScrollIndicator={false}>
        <View>
          <View
            style={[
              twStyles.row,
              twStyles['p-12'],
              twStyles['mb-40'],
              {
                backgroundColor: colors.active,
                borderRadius: 16,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: colors.borderGradient.start,
              },
            ]}
          >
            <View
              style={[
                twStyles.center,
                {
                  width: 24,
                  height: 24,
                  borderRadius: 16,
                  backgroundColor: colors.white,
                  marginRight: 12,
                },
              ]}
            >
              <SmallText style={{ color: colors.primary, fontSize: 18, fontWeight: 'bold' }}>
                ₹
              </SmallText>
            </View>
            <View style={twStyles['flex-1']}>
              <SmallText style={{ color: colors.primary }}>
                Your{' '}
                <SmallText style={{ fontFamily: fonts.dmSans.bold, color: colors.primary }}>
                  booking is confirmed.{' '}
                </SmallText>{' '}
                Below are the details of your upcoming Physio session.
              </SmallText>
            </View>
          </View>

          <MultipleInfoCard title="Session details" items={sessionDetails} />

          <MultipleInfoCard title="Things to bring" items={thingsToBring} />
        </View>
      </ScrollView>

      <View
        style={[
          twStyles['px-20'],
          twStyles['py-12'],
          {
            backgroundColor: colors.white,
            borderTopWidth: 1,
            borderColor: colors.borderGradient.start,
          },
        ]}
      >
        <View style={[twStyles.row]}>
          <PrimaryButton
            style={[twStyles['basis-2/3'], { marginRight: 6 }]}
            title="Tell us your concern"
            onPress={handleConcern}
          />
          <SecondaryButton
            style={twStyles['basis-1/3']}
            title="DONE"
            onPress={() => navigation.navigate('MainTabs')}
          />
        </View>
      </View>
    </GradientLayout>
  );
};

export default BookingDetailsScreen;
