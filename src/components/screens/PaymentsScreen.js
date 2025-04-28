import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { H2Text, H3Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { SAMPLE_SAVED_PAYMENT_METHODS, SAMPLE_PAYMENT_HISTORY } from '../../utils/constants';
import { twStyles } from '../../theme/utils';

const PaymentsScreen = () => {
  const handleAddPaymentMethod = () => {
    console.log('Adding new payment method...');
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Payments" />
      <View style={styles.container}>

        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={[styles.section, twStyles["mt-16"]]}>
            <H3Text style={styles.sectionTitle}>Saved Payment methods</H3Text>
            <MultipleInfoCard 
              items={SAMPLE_SAVED_PAYMENT_METHODS}
            />
          </View>

          <View style={styles.section}>
            <H3Text style={styles.sectionTitle}>Previous Payments</H3Text>
            <MultipleInfoCard 
              items={SAMPLE_PAYMENT_HISTORY}
            />
          </View>
        </ScrollView>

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
  },
  sectionTitle: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 16,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: colors.borderGradient.start,
  },
  addButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
  }
});

export default PaymentsScreen; 