import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { BackButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import DashedDivider from '../ui-atoms/Divider';

const ProfileOption = ({ title, onPress }) => (
  <TouchableOpacity style={styles.profileOption} onPress={onPress}>
    <View style={styles.optionContent}>
      <View style={styles.chatIcon}>
        <Ionicons name="chatbubble-outline" size={20} color="#1E2A47" />
      </View>
      <BodyText style={styles.optionTitle}>{title}</BodyText>
    </View>
    <Ionicons name="chevron-forward" size={20} color="#1E2A47" />
  </TouchableOpacity>
);

const DetailItem = ({ value, label }) => (
  <View style={styles.detailItem}>
    <BodyText style={styles.detailValue}>{value}</BodyText>
    <SmallText style={styles.detailLabel}>{label}</SmallText>
  </View>
);

const ProfileScreen = ({ navigation }) => {
  const handleBack = () => {
    navigation.goBack();
  };

  const handleLogout = () => {
    // Handle logout logic here
    console.log('Logging out...');
  };

  return (
    <GradientLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <BackButton onPress={handleBack} />
          <H1Text style={styles.headerTitle}>Your Profile</H1Text>
        </View>

        <ContentContainer style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80' }}
              style={styles.profileImage}
            />
            <View style={styles.detailsContainer}>
              <H2Text style={styles.userName}>Julius Devanand</H2Text>
              <View style={styles.statsGrid}>
                <View style={styles.statsColumn}>
                  <DetailItem value="42y" label="age" />
                  <DetailItem value="M" label="gender" />
                </View>
                <View style={styles.statsColumn}>
                  <DetailItem value="63kg" label="weight" />
                  <DetailItem value="B+" label="blood group" />
                </View>
                <View style={styles.statsColumn}>
                  <DetailItem value="156cm" label="height" />
                </View>
              </View>
            </View>
          </View>
        </ContentContainer>

        <H2Text style={styles.sectionTitle}>Profile details</H2Text>
        <View style={styles.section}>
          <ContentContainer style={styles.optionsContainer}>
            <ProfileOption
              title="Clinical records"
              onPress={() => navigation.navigate('ClinicalRecords')}
            />
            <DashedDivider />
            <ProfileOption
              title="My Appointments"
              onPress={() => console.log('My Appointments')}
            />
            <DashedDivider />
            <ProfileOption
              title="Payments"
              onPress={() => navigation.navigate('Payments')}
            />
            <DashedDivider />
            <ProfileOption
              title="My Regimen list"
              onPress={() => console.log('My Regimen list')}
            />
          </ContentContainer>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <View style={styles.logoutContent}>
            <Ionicons name="log-out-outline" size={20} color="#1E2A47" />
            <BodyText style={styles.logoutText}>Logout</BodyText>
          </View>
        </TouchableOpacity>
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
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 32,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
    width: 'auto',
    alignSelf: 'stretch',
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  profileImage: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginRight: 16,
  },
  detailsContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    width: '100%',
  },
  statsColumn: {
    flex: 1,
    paddingRight: 12,
  },
  detailItem: {
    marginBottom: 16,
  },
  detailValue: {
    fontSize: 16,
    color: '#1E2A47',
    fontWeight: '600',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 0,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  sectionTitle: {
    marginHorizontal: 20,
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  },
  optionsContainer: {
    padding: 0,
    overflow: 'hidden',
  },
  profileOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionTitle: {
    marginLeft: 12,
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 0,
  },
  logoutButton: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginTop: 'auto',
    marginBottom: 32,
  },
  logoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  logoutText: {
    marginLeft: 8,
    color: '#1E2A47',
    fontSize: 16,
    marginBottom: 0,
  },
});

export default ProfileScreen; 