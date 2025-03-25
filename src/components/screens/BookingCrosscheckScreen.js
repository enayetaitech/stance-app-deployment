import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text } from '../ui-atoms/Typography';
import { PrimaryButton, BackButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';

const BookingCrosscheckScreen = ({ navigation, route }) => {
  const { sessionType, location, date, time } = route.params;

  const handleBack = () => {
    navigation.goBack();
  };

  const handleProceedToPay = () => {
    // Handle payment processing
    console.log('Processing payment...');
    // After successful payment, navigate to confirmation screen
    navigation.replace('BookingConfirmed', {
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
      title: 'Cards', 
      description: 'Credit/Debit Card',
      onPress: () => console.log('Selected Cards')
    },
    { 
      title: 'UPI', 
      description: 'GPay, Paytm, PhonPe',
      onPress: () => console.log('Selected UPI')
    },
    { 
      title: 'Netbanking', 
      description: 'Select your bank',
      onPress: () => console.log('Selected Netbanking')
    },
    { 
      title: 'Wallet', 
      description: 'Select your wallet',
      onPress: () => console.log('Selected Wallet')
    },
  ];

  return (
    <GradientLayout>
      <View style={styles.mainContainer}>
        <View style={styles.header}>
          <BackButton onPress={handleBack} />
          <H1Text style={styles.headerTitle}>Booking Confirmation</H1Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.section}>
            <MultipleInfoCard 
              title="Session details"
              items={sessionDetails}
            />
          </View>

          <View style={styles.section}>
            <View style={styles.amountContainer}>
              <H2Text style={styles.amountTitle}>Total Payable amount:</H2Text>
              <H2Text style={styles.amount}>INR 99</H2Text>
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
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F5F7F0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  headerTitle: {
    marginLeft: 12,
    marginBottom: 0,
    fontSize: 20,
    color: '#1E2A47',
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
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
    fontSize: 18,
    color: '#1E2A47',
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

export default BookingCrosscheckScreen; 