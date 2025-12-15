import React, { useEffect } from 'react';
import { View, Linking, Alert } from 'react-native';
import { H1Text, H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton, SecondaryButton } from '../ui-atoms/Buttons';
import { Card } from '../ui-atoms/Card';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const PaymentSuccessScreen = ({ navigation, route }) => {
  const { patientDetails, centerDetails, selectedSlot, amount } = route.params || {};

  useEffect(() => {
    // Send WhatsApp message automatically
    sendWhatsAppMessage();
  }, []);

  const formatDateTime = () => {
    if (selectedSlot) {
      const startTime = new Date(selectedSlot.startTime);
      const endTime = new Date(selectedSlot.endTime);

      const formattedDate = startTime.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });

      const formatTime = (date) => {
        const hours = date.getHours();
        const minutes = date.getMinutes();
        const period = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 || 12;
        return `${hour12}:${minutes.toString().padStart(2, '0')} ${period}`;
      };

      return `${formattedDate}, ${formatTime(startTime)} - ${formatTime(endTime)}`;
    }
    return 'Date & time not available';
  };

  const createAppointmentMessage = () => {
    const centerName = centerDetails?.name || 'Our Center';
    const centerLocation = centerDetails?.location || 'Please contact us for directions';

    return `Dear ${patientDetails.name}, Your appointment at ${centerName} has been booked successfully for ${formatDateTime()}\nVisit us: ${centerLocation}`;
  };

  const sendWhatsAppMessage = () => {
    const formatPhoneNumber = (phone) => {
      let cleanNumber = phone.replace(/[^\d]/g, '');
      if (cleanNumber.startsWith('0')) {
        cleanNumber = cleanNumber.substring(1);
      }
      if (!cleanNumber.startsWith('91') && cleanNumber.length === 10) {
        cleanNumber = '91' + cleanNumber;
      }
      return cleanNumber;
    };

    const formattedPhone = formatPhoneNumber(patientDetails.phone);
    const message = createAppointmentMessage();
    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/${formattedPhone}?text=${encodedMessage}`;

    Linking.openURL(whatsappURL).catch((err) => {
      console.error('Error opening WhatsApp:', err);
    });
  };

  return (
    <GradientLayout>
      <View style={[{ flex: 1, paddingHorizontal: 20, paddingTop: 60 }]}>
        {/* Success Animation Area */}
        <View style={[twStyles.center, { marginBottom: 40 }]}>
          <View
            style={[
              {
                width: 100,
                height: 100,
                borderRadius: 50,
                backgroundColor: '#10B981',
                marginBottom: 24,
                shadowColor: '#10B981',
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
                elevation: 8,
              },
              twStyles.center,
            ]}
          >
            <Ionicons name="checkmark" size={50} color="white" />
          </View>

          <H1Text style={{ textAlign: 'center', marginBottom: 8, fontSize: 28 }}>
            Booking Confirmed!
          </H1Text>

          <BodyText style={{ textAlign: 'center', color: colors.tertiary, fontSize: 16 }}>
            Your appointment is all set
          </BodyText>
        </View>

        {/* Quick Summary */}
        <View
          style={[
            {
              backgroundColor: 'white',
              borderRadius: 16,
              padding: 24,
              marginBottom: 20,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 3,
            },
          ]}
        >
          <View style={[twStyles.center, { marginBottom: 20 }]}>
            <SmallText
              style={{
                color: colors.tertiary,
                fontSize: 12,
                textTransform: 'uppercase',
                letterSpacing: 1,
              }}
            >
              APPOINTMENT DETAILS
            </SmallText>
          </View>

          <View style={[twStyles.row, twStyles['items-center'], { marginBottom: 16 }]}>
            <Ionicons
              name="calendar-outline"
              size={20}
              color={colors.primary}
              style={{ marginRight: 12 }}
            />
            <View>
              <BodyText style={{ fontFamily: fonts.dmSans.medium, fontSize: 16 }}>
                {formatDateTime()}
              </BodyText>
            </View>
          </View>

          <View style={[twStyles.row, twStyles['items-center'], { marginBottom: 16 }]}>
            <Ionicons
              name="location-outline"
              size={20}
              color={colors.primary}
              style={{ marginRight: 12 }}
            />
            <View style={twStyles['flex-1']}>
              <BodyText style={{ fontFamily: fonts.dmSans.medium, fontSize: 16 }}>
                {centerDetails?.name || 'Center Name'}
              </BodyText>
              <SmallText style={{ color: colors.tertiary, marginTop: 2 }}>
                {centerDetails?.address?.city || 'Location'}
              </SmallText>
            </View>
          </View>

          <View style={[twStyles.row, twStyles['items-center']]}>
            <Ionicons
              name="card-outline"
              size={20}
              color={colors.primary}
              style={{ marginRight: 12 }}
            />
            <View>
              <BodyText style={{ fontFamily: fonts.dmSans.medium, fontSize: 16 }}>
                ₹{amount} Paid
              </BodyText>
              <SmallText style={{ color: colors.tertiary, marginTop: 2 }}>
                Advance payment successful
              </SmallText>
            </View>
          </View>
        </View>

        {/* WhatsApp Confirmation */}
        <View
          style={[
            {
              backgroundColor: '#F0FDF4',
              borderRadius: 12,
              padding: 16,
              marginBottom: 32,
              borderWidth: 1,
              borderColor: '#BBF7D0',
            },
          ]}
        >
          <View style={[twStyles.row, twStyles['items-center']]}>
            <Ionicons name="logo-whatsapp" size={24} color="#10B981" style={{ marginRight: 12 }} />
            <View style={twStyles['flex-1']}>
              <BodyText style={{ color: '#065F46', fontFamily: fonts.dmSans.medium }}>
                Confirmation sent to WhatsApp
              </BodyText>
              <SmallText style={{ color: '#10B981', marginTop: 2 }}>
                Check your messages for appointment details
              </SmallText>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={{ marginTop: 'auto', paddingBottom: 32 }}>
          <PrimaryButton
            title="View My Appointments"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Timeline' })}
            style={{ marginBottom: 12 }}
          />

          <SecondaryButton
            title="Back to Home"
            onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
          />
        </View>
      </View>
    </GradientLayout>
  );
};

export default PaymentSuccessScreen;
