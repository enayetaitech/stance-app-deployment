/* eslint-disable prettier/prettier */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText, H3Text } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { PROFILE_IMAGE } from '../../utils/constants';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { twStyles } from '../../theme/utils';

const DetailItem = ({ value, label }) => (
  <View style={styles.detailItem}>
    <BodyText style={styles.detailValue}>{value}</BodyText>
    <SmallText style={styles.detailLabel}>{label}</SmallText>
  </View>
);

const ProfileScreen = ({ navigation }) => {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        setUserData(data);
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const handleLogout = async () => {
    try {
      console.log('Logging out...');
      // Clear all stored data
      await AsyncStorage.multiRemove([
        'token',
        'refreshToken',
        'centerId',
        'organizationId',
        'userData',
      ]);
      // Navigate to login screen
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (error) {
      console.log('Error during logout:', error);
    }
  };

  const profileOptions = [
    {
      title: 'Clinical records',
      leftElement: <Ionicons name="document-text-outline" size={20} color={colors.primary} />,
      onPress: () => navigation.navigate('ClinicalRecords'),
    },
    {
      title: 'My Appointments',
      leftElement: <Ionicons name="calendar-outline" size={20} color={colors.primary} />,
      onPress: () => navigation.navigate('Timeline'),
    },
    {
      title: 'Payments',
      leftElement: <Ionicons name="card-outline" size={20} color={colors.primary} />,
      onPress: () => navigation.navigate('Payments'),
    },
    {
      title: 'My Regimen list',
      leftElement: <Ionicons name="list-outline" size={20} color={colors.primary} />,
      onPress: () => navigation.navigate('Regimen'),
    },
  ];

  return (
    <GradientLayout>
      <ScreenHeader title="Your Profile" />
      <View style={styles.container}>
        <ContentContainer style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <Image source={{ uri: PROFILE_IMAGE }} style={styles.profileImage} />
            <View style={styles.detailsContainer}>
              <H3Text
                style={styles.userName}
              >{`${userData?.user?.profileData?.firstName || ''} ${userData?.user?.profileData?.lastName || ''}`}</H3Text>
              <View style={styles.statsGrid}>
                <View style={styles.statsColumn}>
                  <DetailItem value={`${userData?.user?.profileData?.age || '45'}y`} label="age" />
                  <DetailItem
                    value={userData?.user?.profileData?.gender || 'Male'}
                    label="gender"
                  />
                </View>
                <View style={styles.statsColumn}>
                  <DetailItem
                    value={`${userData?.user?.profileData?.weight || '45'}kg`}
                    label="weight"
                  />
                  <DetailItem
                    value={userData?.user?.profileData?.bloodGroup || 'A+'}
                    label="blood group"
                  />
                </View>
                <View style={styles.statsColumn}>
                  <DetailItem
                    value={`${userData?.user?.profileData?.height || '45'}cm`}
                    label="height"
                  />
                </View>
              </View>
            </View>
          </View>
        </ContentContainer>

        <View style={styles.section}>
          <H3Text style={[twStyles['mb-10']]}>Profile details</H3Text>
          <MultipleInfoCard items={profileOptions} touchable={true} />
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <View style={styles.logoutContent}>
            <Ionicons name="log-out-outline" size={20} color={colors.primary} />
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
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 0,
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
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 16,
  },
  detailsContainer: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    color: colors.primary,
    marginBottom: 16,
    fontFamily: fonts.dmSans.bold,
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
    fontSize: 14,
    color: colors.primary,
    fontWeight: '600',
    marginBottom: 4,
  },
  detailLabel: {
    fontSize: 11,
    color: colors.tertiary,
    marginBottom: 0,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 16,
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
    color: colors.primary,
    fontSize: 16,
    marginBottom: 0,
  },
});

export default ProfileScreen;
