import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';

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

  const sessionDetails = [
    { title: 'Session type', description: 'In Person' },
    { 
      title: 'Location', 
      description: 'Stance, HSR Layout, 124 Avenue Street, Wellness Center, Mineappolis' 
    },
    { title: 'Date & time', description: '26th Feb, 2025 from 2PM - 3PM' },
    { title: 'Advance Payment', description: 'INR 99' },
  ];

  const thingsToBring = [
    { description: 'Workout clothes' },
    { description: 'Water bottle' },
    { description: 'Towel' },
    { description: 'Yoga Mat' },
  ];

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

          <MultipleInfoCard 
            title="Session details"
            items={sessionDetails}
          />

          <MultipleInfoCard 
            title="Things to bring"
            items={thingsToBring}
          />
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