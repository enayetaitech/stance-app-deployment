import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, H3Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { getAppointmentById } from '../../utils/network';
import { formatDate } from '../../utils/date-utils';


const BookingConfirmationScreen = ({ navigation, route }) => {
  const { appointmentId } = route.params;
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('online');
  const [appointment, setAppointment] = useState(null);
  const [sessionDetails, setSessionDetails] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointment = async () => {
      try {
        const data = await getAppointmentById(appointmentId);
        console.log(data);
        setAppointment(data?.appointment || null);
      } catch (error) {
        console.error('Error fetching appointment:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointment();
  }, [appointmentId]);

  const handleProceedToPay = () => {
    console.log('Processing payment... ', appointmentId);
    navigation.replace('PaymentSuccess', {
      appointmentId,
      amount: appointment?.treatment?.price || 'INR 99'
    });
  };

  useEffect(() => {
    setSessionDetails(appointment ? [
      { title: 'Session type', description: appointment.medium === 'IN_PERSON' ? 'In Person' : 'Online' },
      { title: 'Location', description: appointment.center?.name || 'Stance' },
      { title: 'Date & time', description: `${formatDate(appointment?.event?.startTime)} - ${formatDate(appointment?.event?.endTime).split('from')[1].trim()}` },
    ] : []);
  }, [appointment]);

  const paymentOptions = [
    {
      title: 'Pay Online',
      description: 'UPI, Card, Netbanking',
      onPress: () => setSelectedPaymentMethod('online'),
      leftElement: (
        <View style={[
          twStyles.center,
          {
            width: 16,
            height: 16,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.primary,
            marginRight: 8,
          }
        ]}>
          {selectedPaymentMethod === 'online' && (
            <View style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: colors.info,
            }} />
          )}
        </View>
      )
    },
    {
      title: 'Avl. Package balance',
      description: 'INR 150',
      onPress: () => setSelectedPaymentMethod('package'),
      leftElement: (
        <View style={[
          twStyles.center,
          {
            width: 16,
            height: 16,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.primary,
            marginRight: 8,
          }
        ]}>
          {selectedPaymentMethod === 'package' && (
            <View style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: colors.info,
            }} />
          )}
        </View>
      )
    }
  ];

  if (loading) {
    return (
      <GradientLayout>
        <ScreenHeader title="Booking Confirmation" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <ScreenHeader title="Booking Confirmation" />

      <ScrollView
        style={[twStyles["scrollContent"]]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <MultipleInfoCard
            title="Session details"
            items={sessionDetails}
          />
        </View>

        <View style={[styles.section, twStyles["mb-40"]]}>
          <View style={styles.amountContainer}>
            <H3Text>Total Payable amount:</H3Text>
            <H3Text style={styles.amount}>{appointment?.treatment?.price || 'INR 99'}</H3Text>
          </View>

          <MultipleInfoCard
            items={paymentOptions}
            touchable={true}
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title={`Proceed to Pay ${appointment?.treatment?.price || 'INR 99'}`}
          onPress={handleProceedToPay}
          style={styles.proceedButton}
        />
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  amountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  amountTitle: {
    fontSize: 18,
    color: colors.primary,
    marginBottom: 0,
  },
  amount: {
    fontSize: 20,
    fontFamily: fonts.dmSans.semi,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 0,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  proceedButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
  },
});

export default BookingConfirmationScreen; 