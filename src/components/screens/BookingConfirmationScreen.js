import React, { useState, useEffect, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity, Alert, Linking } from 'react-native';
import { H2Text, H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { Card } from '../ui-atoms/Card';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { Ionicons } from '@expo/vector-icons';
import { executeQuery, createAppointment } from '../../utils/network';
import { GET_USER_PROFILE, CENTERS_QUERY, GET_SERVICES } from '../../utils/queries';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BookingConfirmationScreen = ({ navigation, route }) => {
  const {
    sessionType,
    location,
    date,
    time,
    consultant,
    appointmentId,
    selectedTime,
    timeSlots = [],
    selectedCenter,
    serviceId,
  } = route.params || {};

  const [patientDetails, setPatientDetails] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [centerDetails, setCenterDetails] = useState(null);
  const [serviceDetails, setServiceDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadBookingDetails();
  }, []);

  const loadBookingDetails = async () => {
    try {
      setLoading(true);

      // Get user data
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        const userId = userData.user._id;

        // Fetch user profile
        const userProfile = await executeQuery(GET_USER_PROFILE, { userId });
        if (userProfile?.user?.profileData) {
          const { firstName, lastName } = userProfile.user.profileData;
          setPatientDetails({
            name: `${firstName || ''} ${lastName || ''}`.trim() || 'Patient',
            email: userProfile.user.email || '',
            phone: userProfile.user.phone || '',
          });
        }

        // Use selectedCenter from route params or get from user profile
          if (selectedCenter) {
            setCenterDetails(selectedCenter);

            // Fetch services data
            const servicesData = await executeQuery(GET_SERVICES, { centerId: [selectedCenter._id] });
            let chosenService = null;

            if (serviceId && servicesData?.services) {
              chosenService = servicesData.services.find((service) => service._id === serviceId) || null;
            }

            if (!chosenService) {
              chosenService =
                servicesData?.services?.find(
                  (service) => service.name === '2025 - First visit assessment',
                ) || { name: 'First Visit', price: 100 };
            }

            setServiceDetails(chosenService);
          } else {
          // Fallback: Get center ID from user profile
          const centers = userData.user?.profileData?.centers;
          if (centers && centers.length > 0) {
            const centerId = typeof centers[0] === 'string' ? centers[0] : centers[0]._id;

            // Fetch centers data
            const centersData = await executeQuery(CENTERS_QUERY);
            const currentCenter = centersData?.centers?.find((c) => c._id === centerId);
            setCenterDetails(currentCenter);

            // Fetch services data
            const servicesData = await executeQuery(GET_SERVICES, { centerId: [centerId] });
            let chosenService = null;

            if (serviceId && servicesData?.services) {
              chosenService = servicesData.services.find((service) => service._id === serviceId) || null;
            }

            if (!chosenService) {
              chosenService =
                servicesData?.services?.find(
                  (service) => service.name === '2025 - First visit assessment',
                ) || { name: 'First Visit', price: 100 };
            }

            setServiceDetails(chosenService);
          }
        }
      }
    } catch (error) {
      console.error('Error loading booking details:', error);
      Alert.alert('Error', 'Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const selectedSlot = useMemo(() => {
    return timeSlots.find((slot) => slot.id === selectedTime);
  }, [timeSlots, selectedTime]);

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
    return `${date}, ${time}`;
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
      Alert.alert('Error', 'Could not open WhatsApp');
    });
  };

  const handleProceedToPay = () => {
    if (!selectedSlot || !centerDetails) {
      Alert.alert('Error', 'Missing booking information. Please try again.');
      return;
    }

    // Navigate to payment processing screen
    navigation.navigate('PaymentProcessing', {
      amount: serviceDetails?.bookingAmount || serviceDetails?.price || 100,
      serviceFullPrice: serviceDetails?.price || 0,
      serviceName: serviceDetails?.name || 'Consultation',
      patientDetails,
      sessionType,
      selectedSlot,
      centerDetails,
      consultant,
      serviceId: serviceDetails?._id,
      isNewUser: true,
    });
  };

  if (loading) {
    return (
      <GradientLayout>
        <ScreenHeader title="Booking Confirmation" />
        <View style={[twStyles.container, twStyles.center]}>
          <BodyText>Loading booking details...</BodyText>
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <ScreenHeader title="Booking Confirmation" />

      <ScrollView showsVerticalScrollIndicator={false} style={[{ paddingHorizontal: 16 }]}>
        {/* Appointment Summary */}
        <View
          style={[
            {
              backgroundColor: colors.primary,
              borderRadius: 16,
              padding: 20,
              marginBottom: 20,
            },
          ]}
        >
          <View style={[twStyles.row, twStyles['items-center'], { marginBottom: 12 }]}>
            <Ionicons name="calendar-outline" size={20} color="white" style={{ marginRight: 8 }} />
            <H3Text style={{ color: 'white' }}>Appointment Summary</H3Text>
          </View>
          <BodyText style={{ color: 'white', fontSize: 16, lineHeight: 24 }}>
            {formatDateTime()}
          </BodyText>
          <SmallText style={{ color: 'rgba(255,255,255,0.8)', marginTop: 4 }}>
            {sessionType === 'in-person' ? 'In-Person Visit' : 'Online Consultation'}
          </SmallText>
        </View>

        {/* Location Card */}
        <Card style={{ marginBottom: 16, padding: 20 }}>
          <View style={[twStyles.row, twStyles['items-center'], { marginBottom: 12 }]}>
            <Ionicons
              name="location-outline"
              size={18}
              color={colors.primary}
              style={{ marginRight: 8 }}
            />
            <H3Text style={{ fontSize: 16 }}>Location</H3Text>
          </View>

          <BodyText style={{ fontFamily: fonts.dmSans.bold, marginBottom: 6, fontSize: 16 }}>
            {centerDetails?.name || 'Center Name'}
          </BodyText>

          <SmallText style={{ color: colors.tertiary, lineHeight: 20, marginBottom: 12 }}>
            {centerDetails?.address
              ? `${centerDetails.address.street}, ${centerDetails.address.city}, ${centerDetails.address.state}`
              : 'Address not available'}
          </SmallText>

          <View style={[twStyles.row, twStyles['justify-between']]}>
            {centerDetails?.phone && (
              <TouchableOpacity
                onPress={() => Linking.openURL(`tel:${centerDetails.phone}`)}
                style={[twStyles.row, twStyles['items-center']]}
              >
                <Ionicons name="call-outline" size={14} color={colors.primary} />
                <SmallText style={{ color: colors.primary, marginLeft: 4 }}>Call</SmallText>
              </TouchableOpacity>
            )}

            {centerDetails?.location && (
              <TouchableOpacity
                onPress={() => Linking.openURL(centerDetails.location)}
                style={[twStyles.row, twStyles['items-center']]}
              >
                <Ionicons name="map-outline" size={14} color={colors.primary} />
                <SmallText style={{ color: colors.primary, marginLeft: 4 }}>Directions</SmallText>
              </TouchableOpacity>
            )}
          </View>
        </Card>

        {/* Consultant Card */}
        {consultant && (
          <Card style={{ marginBottom: 16, padding: 20 }}>
            <View style={[twStyles.row, twStyles['items-center']]}>
              <View
                style={[
                  {
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: colors.active,
                    marginRight: 12,
                  },
                  twStyles.center,
                ]}
              >
                <Ionicons name="person-outline" size={20} color={colors.primary} />
              </View>
              <View>
                <SmallText style={{ color: colors.tertiary, fontSize: 12 }}>Consultant</SmallText>
                <BodyText style={{ fontFamily: fonts.dmSans.medium, fontSize: 16 }}>
                  {consultant.name}
                </BodyText>
              </View>
            </View>
          </Card>
        )}

        {/* Payment Summary */}
        <Card style={{ marginBottom: 16, padding: 20 }}>
          <View
            style={[
              twStyles.row,
              twStyles['justify-between'],
              twStyles['items-center'],
              { marginBottom: 16 },
            ]}
          >
            <H3Text style={{ fontSize: 16 }}>Payment Summary</H3Text>
            <H2Text style={{ fontSize: 24, fontFamily: fonts.dmSans.bold, color: colors.primary }}>
              ₹{100}
            </H2Text>
          </View>

          <View
            style={[
              {
                backgroundColor: '#FFF7ED',
                borderRadius: 12,
                padding: 16,
                borderLeftWidth: 4,
                borderLeftColor: '#F59E0B',
              },
            ]}
          >
            <SmallText style={{ color: '#92400E', lineHeight: 20 }}>
              <SmallText style={{ fontFamily: fonts.dmSans.bold }}>Note:</SmallText> This advance
              payment will be adjusted in your final bill.
            </SmallText>
          </View>
        </Card>

        {/* Payment Method */}
        <Card style={{ marginBottom: 24, padding: 20 }}>
          <H3Text style={{ marginBottom: 16, fontSize: 16 }}>Payment Method</H3Text>

          <View
            style={[
              {
                borderWidth: 1,
                borderColor: colors.primary,
                backgroundColor: colors.active,
                borderRadius: 12,
                padding: 16,
              },
            ]}
          >
            <View style={[twStyles.row, twStyles['items-center']]}>
              <Ionicons
                name="card-outline"
                size={24}
                color={colors.primary}
                style={{ marginRight: 12 }}
              />
              <View style={twStyles['flex-1']}>
                <BodyText style={{ fontFamily: fonts.dmSans.medium }}>Online Payment</BodyText>
                <SmallText style={{ color: colors.tertiary }}>UPI • Cards • Net Banking</SmallText>
              </View>
              <View
                style={[
                  {
                    width: 20,
                    height: 20,
                    borderRadius: 10,
                    backgroundColor: colors.primary,
                  },
                  twStyles.center,
                ]}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: 'white',
                  }}
                />
              </View>
            </View>
          </View>
        </Card>
      </ScrollView>

      {/* Proceed Button */}
      <View
        style={[
          twStyles['px-16'],
          {
            backgroundColor: '#FFFFFF',
            paddingVertical: 8,
            borderTopWidth: 1,
            borderTopColor: '#E0E0E0',
          },
        ]}
      >
        <PrimaryButton
          title={isProcessing ? 'Processing...' : `Pay ₹${100}`}
          onPress={handleProceedToPay}
          disabled={isProcessing}
        />
      </View>
    </GradientLayout>
  );
};

export default BookingConfirmationScreen;
