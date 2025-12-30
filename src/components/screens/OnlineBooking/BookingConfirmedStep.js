import React from 'react';
import { View, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H1Text, H2Text, H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton, SecondaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';

const BookingConfirmedStep = ({ bookingData, userData, onBackToHome }) => {
  const { service, slot, appointment, meetingLink, centerName } = bookingData;

  const formatDateTime = () => {
    if (!slot?.startTimeRaw) return slot?.displayTime || 'N/A';

    try {
      const date = new Date(slot.startTimeRaw);
      const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      };
      const dateStr = date.toLocaleDateString('en-US', options);
      const timeStr = date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
      return `${dateStr} at ${timeStr}`;
    } catch (e) {
      return slot?.displayTime || 'N/A';
    }
  };

  const handleJoinMeeting = () => {
    if (meetingLink) {
      Linking.openURL(meetingLink).catch(() => {
        Alert.alert('Error', 'Unable to open meeting link');
      });
    } else {
      Alert.alert(
        'Meeting Link',
        'The meeting link will be sent to your email before the appointment.'
      );
    }
  };

  const handleAddToCalendar = () => {
    // For now, just show an alert. In a real app, this would integrate with the device calendar
    Alert.alert(
      'Add to Calendar',
      'Calendar integration coming soon! You will receive a calendar invite via email.'
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Success Icon */}
        <View style={styles.successIconContainer}>
          <View style={styles.successCircle}>
            <Ionicons name="checkmark" size={48} color={colors.primary} />
          </View>
        </View>

        {/* Success Message */}
        <View style={styles.messageContainer}>
          <H1Text style={styles.successTitle}>Booking Confirmed!</H1Text>
          <BodyText style={styles.successSubtitle}>
            Your online consultation has been scheduled successfully.
          </BodyText>
        </View>

        {/* Appointment Details Card */}
        <View style={styles.detailsCard}>
          <H3Text style={styles.cardTitle}>Appointment Details</H3Text>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="medical-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <SmallText style={styles.detailLabel}>Service</SmallText>
              <BodyText style={styles.detailValue}>{service?.name || 'Online Consultation'}</BodyText>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <SmallText style={styles.detailLabel}>Date & Time</SmallText>
              <BodyText style={styles.detailValue}>{formatDateTime()}</BodyText>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="time-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <SmallText style={styles.detailLabel}>Duration</SmallText>
              <BodyText style={styles.detailValue}>{service?.duration || 45} minutes</BodyText>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <Ionicons name="desktop-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.detailContent}>
              <SmallText style={styles.detailLabel}>Session Type</SmallText>
              <View style={styles.onlineBadge}>
                <SmallText style={styles.onlineText}>Online Session</SmallText>
              </View>
            </View>
          </View>

          {appointment?.seqNo && (
            <View style={styles.detailRow}>
              <View style={styles.detailIcon}>
                <Ionicons name="document-text-outline" size={20} color={colors.primary} />
              </View>
              <View style={styles.detailContent}>
                <SmallText style={styles.detailLabel}>Booking ID</SmallText>
                <BodyText style={styles.detailValue}>#{appointment.seqNo}</BodyText>
              </View>
            </View>
          )}
        </View>

        {/* Meeting Link Card */}
        {meetingLink && (
          <View style={styles.meetingCard}>
            <View style={styles.meetingHeader}>
              <Ionicons name="videocam" size={24} color="#059669" />
              <H3Text style={styles.meetingTitle}>Meeting Link Ready</H3Text>
            </View>
            <SmallText style={styles.meetingDescription}>
              Click the button below to join your online consultation at the scheduled time.
            </SmallText>
            <SecondaryButton
              title="Join Meeting"
              onPress={handleJoinMeeting}
              style={styles.meetingButton}
            />
          </View>
        )}

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Ionicons name="information-circle-outline" size={20} color="#3B82F6" />
          <View style={styles.infoContent}>
            <SmallText style={styles.infoText}>
              A confirmation email with the meeting link has been sent to your registered email
              address. Please join the meeting 5 minutes before the scheduled time.
            </SmallText>
          </View>
        </View>

        {/* Tips Card */}
        <View style={styles.tipsCard}>
          <H3Text style={styles.tipsTitle}>Tips for your session</H3Text>
          <View style={styles.tipRow}>
            <Ionicons name="wifi-outline" size={16} color={colors.secondary} />
            <SmallText style={styles.tipText}>
              Ensure you have a stable internet connection
            </SmallText>
          </View>
          <View style={styles.tipRow}>
            <Ionicons name="volume-high-outline" size={16} color={colors.secondary} />
            <SmallText style={styles.tipText}>
              Find a quiet place for the consultation
            </SmallText>
          </View>
          <View style={styles.tipRow}>
            <Ionicons name="camera-outline" size={16} color={colors.secondary} />
            <SmallText style={styles.tipText}>
              Test your camera and microphone beforehand
            </SmallText>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton title="Back to Home" onPress={onBackToHome} />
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
    paddingBottom: 100,
  },
  successIconContainer: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 24,
  },
  successCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#DDFE71',
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  successTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  successSubtitle: {
    fontSize: 16,
    color: colors.secondary,
    textAlign: 'center',
  },
  detailsCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.secondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
  },
  onlineBadge: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  onlineText: {
    fontSize: 12,
    color: '#059669',
    fontWeight: '500',
  },
  meetingCard: {
    backgroundColor: '#ECFDF5',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  meetingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  meetingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#059669',
    marginLeft: 8,
  },
  meetingDescription: {
    fontSize: 14,
    color: '#047857',
    marginBottom: 16,
  },
  meetingButton: {
    borderColor: '#059669',
  },
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  infoContent: {
    flex: 1,
    marginLeft: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#1E40AF',
    lineHeight: 18,
  },
  tipsCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 12,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 13,
    color: colors.secondary,
    marginLeft: 8,
    flex: 1,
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

export default BookingConfirmedStep;
