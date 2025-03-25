import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton, BackButton } from '../ui-atoms/Buttons';
import DashedDivider from '../ui-atoms/Divider';
import GradientLayout from '../layouts/GradientLayout';

const DetailRow = ({ label, value }) => (
  <TouchableOpacity style={styles.detailRow}>
    <SmallText style={styles.detailLabel}>{label}</SmallText>
    <View style={styles.detailValueContainer}>
      <BodyText style={styles.detailValue}>{value}</BodyText>
      <View style={styles.chevronRight} />
    </View>
  </TouchableOpacity>
);

const PaymentOption = ({ title, style }) => (
  <TouchableOpacity style={[styles.paymentOption, style]}>
    <BodyText style={styles.paymentOptionText}>{title}</BodyText>
    <View style={styles.chevronRight} />
  </TouchableOpacity>
);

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
            <H2Text style={styles.sectionTitle}>Session details</H2Text>
            <View style={styles.detailsCard}>
              <DetailRow label="Session type" value="In Person" />
              <DashedDivider />
              <DetailRow label="Location" value="Stance, HSR Layout" />
              <DashedDivider />
              <DetailRow label="Date & time" value="26th Feb, 2025 from 2PM - 3PM" />
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.amountContainer}>
              <H2Text style={styles.amountTitle}>Total Payable amount:</H2Text>
              <H2Text style={styles.amount}>INR 99</H2Text>
            </View>

            <View style={styles.detailsCard}>
              <DetailRow label="Cards" value="Credit/Debit Card" />
              <DashedDivider />
              <DetailRow label="UPI" value="GPay, Paytm, PhonPe" />
              <DashedDivider />
              <DetailRow label="Netbanking" value="Select your bank" />
              <DashedDivider />
              <DetailRow label="Wallet" value="Select your wallet" />
              <DashedDivider />
            </View>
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
  sectionTitle: {
    fontSize: 18,
    color: '#1E2A47',
    marginBottom: 16,
  },
  detailsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  detailRow: {
    paddingVertical: 12,
  },
  detailLabel: {
    color: '#6B6B6B',
    fontSize: 14,
    marginLeft: 16,
    marginRight: 16,
    marginBottom: 2,
  },
  detailValueContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailValue: {
    color: '#1E2A47',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 0,
    marginRight: 16,
    marginLeft: 16,
  },
  chevronRight: {
    width: 8,
    height: 8,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#1E2A47',
    transform: [{ rotate: '45deg' }],
    marginRight: 16,
    marginLeft: 16,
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
  paymentSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
  },
  paymentOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  paymentOptionText: {
    color: '#1E2A47',
    fontSize: 16,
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