import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton, BackButton } from '../ui-atoms/Buttons';
import DashedDivider from '../ui-atoms/Divider';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';

const SavedCardItem = ({ cardType, lastFourDigits, onDelete }) => (
  <View style={styles.savedCardItem}>
    <View style={styles.cardInfo}>
      <SmallText style={styles.cardType}>{cardType}</SmallText>
      <BodyText style={styles.cardNumber}>{cardType} ****{lastFourDigits}</BodyText>
    </View>
    <TouchableOpacity onPress={onDelete}>
      <Ionicons name="trash-outline" size={20} color="#FF4444" />
    </TouchableOpacity>
  </View>
);

const PaymentHistoryItem = ({ paymentMethod, date, amount }) => (
  <View style={styles.historyItem}>
    <View style={styles.historyInfo}>
      <SmallText style={styles.paymentType}>{paymentMethod}</SmallText>
      <SmallText style={styles.paymentDate}>{date}</SmallText>
    </View>
    <BodyText style={styles.paymentAmount}>{amount}</BodyText>
  </View>
);

const PaymentsScreen = ({ navigation }) => {
  const handleBack = () => {
    navigation.goBack();
  };

  const handleAddPaymentMethod = () => {
    // Handle adding new payment method
    console.log('Adding new payment method...');
  };

  return (
    <GradientLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <BackButton onPress={handleBack} />
          <H1Text style={styles.headerTitle}>Payments</H1Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Saved Payment methods</H2Text>
            <ContentContainer style={styles.cardsContainer}>
              <SavedCardItem 
                cardType="Visa"
                lastFourDigits="1234"
                onDelete={() => console.log('Delete card')}
              />
              <DashedDivider />
              <SavedCardItem 
                cardType="Mastercard"
                lastFourDigits="7128"
                onDelete={() => console.log('Delete card')}
              />
            </ContentContainer>
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Previous Payments</H2Text>
            <ContentContainer style={styles.historyContainer}>
              <PaymentHistoryItem 
                paymentMethod="Credit Card"
                date="12 Jan 2025"
                amount="INR 1000"
              />
              <DashedDivider />
              <PaymentHistoryItem 
                paymentMethod="UPI"
                date="04 Jan 2025"
                amount="INR 950"
              />
              <DashedDivider />
              <PaymentHistoryItem 
                paymentMethod="Debit Card"
                date="26 Dec 2024"
                amount="INR 1500"
              />
            </ContentContainer>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <PrimaryButton
            title="Add New Payment Method"
            onPress={handleAddPaymentMethod}
            style={styles.addButton}
          />
        </View>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  headerTitle: {
    marginLeft: 12,
    fontSize: 24,
    color: '#1E2A47',
    marginBottom: 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  },
  cardsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    padding: 0,
  },
  savedCardItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  cardInfo: {
    flex: 1,
  },
  cardType: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 4,
  },
  cardNumber: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 0,
  },
  historyContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    padding: 0,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  historyInfo: {
    flex: 1,
  },
  paymentType: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 4,
  },
  paymentDate: {
    fontSize: 14,
    color: '#1E2A47',
    marginBottom: 0,
  },
  paymentAmount: {
    fontSize: 16,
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
  addButton: {
    backgroundColor: '#1E2A47',
    borderRadius: 12,
  },
});

export default PaymentsScreen; 