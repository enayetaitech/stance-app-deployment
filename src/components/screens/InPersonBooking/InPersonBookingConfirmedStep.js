import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H2Text, H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';

const InPersonBookingConfirmedStep = ({ bookingData, onDone }) => {
  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Success Icon */}
        <View style={styles.successIconContainer}>
          <View style={styles.successIconOuter}>
            <View style={styles.successIconInner}>
              <Ionicons name="checkmark" size={48} color={colors.white} />
            </View>
          </View>
        </View>

        {/* Success Message */}
        <H2Text style={styles.successTitle}>Booking Confirmed!</H2Text>
        <BodyText style={styles.successSubtitle}>
          Your in-person session has been successfully booked
        </BodyText>

        {/* Appointment Details Card */}
        <View style={styles.card}>
          <H3Text style={styles.cardTitle}>Appointment Details</H3Text>
          <View style={styles.divider} />

          {/* Location */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="location" size={20} color="#16A34A" />
            </View>
            <View style={styles.detailInfo}>
              <SmallText style={styles.detailLabel}>Location</SmallText>
              <BodyText style={styles.detailValue}>{bookingData.centerName}</BodyText>
              <SmallText style={styles.detailSubtext}>In Person Consultation</SmallText>
            </View>
          </View>

          {/* Date & Time */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="calendar" size={20} color="#3B82F6" />
            </View>
            <View style={styles.detailInfo}>
              <SmallText style={styles.detailLabel}>Date & Time</SmallText>
              <BodyText style={styles.detailValue}>
                {bookingData.selectedDate}
              </BodyText>
              <SmallText style={styles.detailSubtext}>
                {bookingData.selectedTimeSlot?.displayTime}
              </SmallText>
            </View>
          </View>

          {/* Service */}
          <View style={styles.detailRow}>
            <View style={styles.iconContainer}>
              <Ionicons name="medkit" size={20} color="#9333EA" />
            </View>
            <View style={styles.detailInfo}>
              <SmallText style={styles.detailLabel}>Service</SmallText>
              <BodyText style={styles.detailValue}>{bookingData.serviceName}</BodyText>
              <SmallText style={styles.detailSubtext}>
                {bookingData.serviceDuration} minutes
              </SmallText>
            </View>
          </View>

          {/* Consultant */}
          {bookingData.consultantName && (
            <View style={styles.detailRow}>
              <View style={styles.iconContainer}>
                <Ionicons name="person" size={20} color="#F59E0B" />
              </View>
              <View style={styles.detailInfo}>
                <SmallText style={styles.detailLabel}>Consultant</SmallText>
                <BodyText style={styles.detailValue}>{bookingData.consultantName}</BodyText>
              </View>
            </View>
          )}
        </View>

        {/* Info Note */}
        <View style={styles.infoNote}>
          <Ionicons name="information-circle" size={20} color="#3B82F6" />
          <BodyText style={styles.infoNoteText}>
            A confirmation has been sent to your registered email address.
          </BodyText>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <PrimaryButton title="Done" onPress={onDone} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  successIconContainer: {
    alignItems: 'center',
    marginVertical: 24,
  },
  successIconOuter: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successIconInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#16A34A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: colors.secondary,
    textAlign: 'center',
    marginBottom: 32,
  },
  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 12,
  },
  divider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  detailInfo: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.secondary,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
  },
  detailSubtext: {
    fontSize: 14,
    color: colors.secondary,
    marginTop: 2,
  },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 16,
  },
  infoNoteText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 14,
    color: '#1E40AF',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    padding: 16,
    paddingBottom: 32,
  },
});

export default InPersonBookingConfirmedStep;
