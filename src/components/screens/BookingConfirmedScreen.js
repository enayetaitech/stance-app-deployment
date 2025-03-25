import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import DashedDivider from '../ui-atoms/Divider';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';

const DetailRow = ({ label, value }) => (
  <View style={styles.detailRow}>
    <SmallText style={styles.detailLabel}>{label}</SmallText>
    <BodyText style={styles.detailValue}>{value}</BodyText>
  </View>
);

const ThingToBring = ({ item }) => (
  <View style={styles.thingToBringRow}>
    <Ionicons name="shirt-outline" size={20} color="#1E2A47" />
    <BodyText style={styles.thingToBringText}>{item}</BodyText>
  </View>
);

const BookingConfirmedScreen = ({ navigation, route }) => {
  const handleConcern = () => {
    navigation.navigate('UserFeedback');
  };

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.successContainer}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={32} color="#fff" />
            </View>
            <H1Text style={styles.headerTitle}>Booking Confirmed</H1Text>
            <View style={styles.confirmationMessage}>
              <BodyText style={styles.confirmationText}>
                Your booking is confirmed. Below are the details of your upcoming Physio session.
              </BodyText>
            </View>
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Session details</H2Text>
            <View style={styles.detailsCard}>
              <DetailRow label="Session type" value="In Person" />
              <DashedDivider />
              <DetailRow 
                label="Location" 
                value="Stance, HSR Layout, 124 Avenue Street, Wellness Center, Mineappolis" 
              />
              <DashedDivider />
              <DetailRow label="Date & time" value="26th Feb, 2025 from 2PM - 3PM" />
              <DashedDivider />
              <DetailRow label="Advance Payment" value="INR 99" />
            </View>
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Things to bring</H2Text>
            <View style={styles.detailsCard}>
              <ThingToBring item="Workout clothes" />
              <DashedDivider />
              <ThingToBring item="Water bottle" />
              <DashedDivider />
              <ThingToBring item="Towel" />
              <DashedDivider />
              <ThingToBring item="Yoga Mat" />
            </View>
          </View>
        </ContentContainer>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Tell us your concern"
          onPress={handleConcern}
          style={styles.concernButton}
        />
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  successContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    color: '#1E2A47',
    marginBottom: 8,
  },
  confirmationMessage: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  confirmationText: {
    textAlign: 'center',
    color: '#6B6B6B',
    marginBottom: 0,
  },
  section: {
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
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  detailRow: {
    padding: 16,
  },
  detailLabel: {
    color: '#6B6B6B',
    marginBottom: 4,
  },
  detailValue: {
    color: '#1E2A47',
    fontWeight: '600',
    marginBottom: 0,
  },
  thingToBringRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  thingToBringText: {
    color: '#1E2A47',
    marginLeft: 12,
    marginBottom: 0,
  },
  footer: {
    backgroundColor: '#F5F7F0',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  concernButton: {
    backgroundColor: '#1E2A47',
  },
});

export default BookingConfirmedScreen; 