import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { H2Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';

const PaymentsScreen = () => {
  const handleAddPaymentMethod = () => {
    // Handle adding new payment method
    console.log('Adding new payment method...');
  };

  const savedPaymentMethods = [
    {
      title: 'Visa',
      description: 'Visa ****1234',
      rightElement: (
        <TouchableOpacity onPress={() => console.log('Delete Visa card')}>
          <Ionicons name="trash-outline" size={20} color="#FF4444" />
        </TouchableOpacity>
      )
    },
    {
      title: 'Mastercard',
      description: 'Mastercard ****7128',
      rightElement: (
        <TouchableOpacity onPress={() => console.log('Delete Mastercard')}>
          <Ionicons name="trash-outline" size={20} color="#FF4444" />
        </TouchableOpacity>
      )
    }
  ];

  const paymentHistory = [
    {
      title: 'Credit Card',
      description: 'INR 1000',
      subtitle: '12 Jan 2025'
    },
    {
      title: 'UPI',
      description: 'INR 950',
      subtitle: '04 Jan 2025'
    },
    {
      title: 'Debit Card',
      description: 'INR 1500',
      subtitle: '26 Dec 2024'
    }
  ];

  return (
    <GradientLayout>
      <ScreenHeader title="Payments" />
      <View style={styles.container}>

        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Saved Payment methods</H2Text>
            <MultipleInfoCard 
              items={savedPaymentMethods}
            />
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Previous Payments</H2Text>
            <MultipleInfoCard 
              items={paymentHistory}
            />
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
  }
});

export default PaymentsScreen; 