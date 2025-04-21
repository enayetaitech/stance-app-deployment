import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, H3Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { fonts } from '../../theme/fonts';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';

const BookingConfirmationScreen = ({ navigation, route }) => {
  const { sessionType, location, date, time } = route.params;
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('online');

  const handleProceedToPay = () => {
    // Handle payment processing
    console.log('Processing payment...');
    // After successful payment, navigate to confirmation screen
    navigation.replace('PaymentSuccess', {
      sessionType,
      location,
      date,
      time,
      amount: 'INR 99'
    });
  };

  const sessionDetails = [
    { title: 'Session type', description: 'In Person' },
    { title: 'Location', description: 'Stance, HSR Layout' },
    { title: 'Date & time', description: '26th Feb, 2025 from 2PM - 3PM' },
  ];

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
              <H3Text style={styles.amount}>INR 99</H3Text>
            </View>

            <MultipleInfoCard 
              items={paymentOptions}
              touchable={true}
            />
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title="Proceed to Pay INR 99"
            onPress={handleProceedToPay}
            style={styles.proceedButton}
          />
        </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  amountContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  amountTitle: {
    fontSize: 18,
    color: '#1E2A47',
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
    backgroundColor: '#1E2A47',
    borderRadius: 12,
  },
});

export default BookingConfirmationScreen; 