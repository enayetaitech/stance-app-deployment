/* eslint-disable prettier/prettier */
import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText, H3Text } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { PROFILE_IMAGE } from '../../utils/constants';
import { getUserProfile, getLastPaidAppointment } from '../../utils/network';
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
  const [lastPaidConsultant, setLastPaidConsultant] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
    }, []),
  );

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        setUserData(data);

        // Fetch fresh profile data from API to get consultant, centers etc.
        const userId = data?.user?._id;
        if (userId) {
          const [profileResponse, paidApptResponse] = await Promise.all([
            getUserProfile(userId),
            getLastPaidAppointment(userId),
          ]);
          if (profileResponse?.user) {
            const freshData = { ...data, user: { ...data.user, ...profileResponse.user, profileData: { ...data.user.profileData, ...profileResponse.user.profileData } } };
            setUserData(freshData);
            await AsyncStorage.setItem('userData', JSON.stringify(freshData));
          }
          const events = paidApptResponse?.events?.data || [];
          const lastPaid = events[0]?.appointment?.consultant || null;
          setLastPaidConsultant(lastPaid);
        }
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const formatDateOfBirth = (timestamp) => {
    if (!timestamp) return 'N/A';
    // dob is stored as seconds since epoch
    const date = new Date(timestamp * 1000);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const calculateAge = (timestamp) => {
    if (!timestamp) return 'N/A';
    // dob is stored as seconds since epoch
    const birthDate = new Date(timestamp * 1000);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return `${age} years`;
  };

  const getConsultantName = () => {
    const consultant = lastPaidConsultant || userData?.user?.profileData?.consultant;
    if (!consultant?.profileData) return 'N/A';
    const firstName = consultant.profileData.firstName || '';
    const lastName = consultant.profileData.lastName || '';
    return `${firstName} ${lastName}`.trim() || 'N/A';
  };

  const getCenterNames = () => {
    const centers = userData?.user?.profileData?.centers;
    if (!centers || centers.length === 0) return 'N/A';
    return centers.map(c => c.name).filter(Boolean).join(', ') || 'N/A';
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
      // Navigate to phone verification screen
      navigation.reset({
        index: 0,
        routes: [{ name: 'PhoneVerification' }],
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
      title: 'Clinical Documents',
      leftElement: <Ionicons name="cloud-upload-outline" size={20} color={colors.primary} />,
      onPress: () => navigation.navigate('Uploads'),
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
    {
      title: 'Preferred Time',
      leftElement: <Ionicons name="time-outline" size={20} color={colors.primary} />,
      onPress: () => navigation.navigate('PreferredTime'),
    },
  ];

  return (
    <GradientLayout>
      <ScreenHeader title="Your Profile" />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={styles.profileInfo}>
              <Image source={{ uri: PROFILE_IMAGE }} style={styles.profileImage} />
              <View style={styles.detailsContainer}>
                <H3Text
                  style={styles.userName}
                >{`${userData?.user?.profileData?.firstName || ''} ${userData?.user?.profileData?.lastName || ''}`}</H3Text>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => navigation.navigate('EditProfile')}
                >
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                  <BodyText style={styles.editButtonText}>Edit</BodyText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <View style={styles.profileDetails}>
            <View style={styles.statsGrid}>
              <View style={styles.statsColumn}>
                <DetailItem
                  value={formatDateOfBirth(userData?.user?.profileData?.dob)}
                  label="date of birth"
                />
                <DetailItem value={userData?.user?.phone || 'N/A'} label="phone" />
                <DetailItem value={getConsultantName()} label="consultant" />
              </View>
              <View style={styles.statsColumn}>
                <DetailItem value={userData?.user?.email || 'N/A'} label="email" />
                <DetailItem value={userData?.user?.profileData?.gender || 'N/A'} label="gender" />
                <DetailItem value={calculateAge(userData?.user?.profileData?.dob)} label="age" />
              </View>
            </View>
            <View style={styles.statsGrid}>
              <View style={{flex: 1}}>
                <DetailItem value={getCenterNames()} label="centre" />
              </View>
            </View>
            {userData?.user?.profileData?.bio && (
              <View style={styles.bioContainer}>
                <SmallText style={styles.bioLabel}>bio</SmallText>
                <BodyText style={styles.bioText}>{userData?.user?.profileData?.bio}</BodyText>
              </View>
            )}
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
      </ScrollView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 32,
  },
  profileCard: {
    marginHorizontal: 20,
    marginBottom: 32,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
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
  profileHeader: {
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
    marginBottom: 16,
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  userName: {
    fontSize: 16,
    color: colors.primary,
    fontFamily: fonts.dmSans.bold,
    flex: 1,
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#F5F7F0',
  },
  editButtonText: {
    marginLeft: 4,
    color: colors.primary,
    fontSize: 14,
    marginBottom: 0,
  },
  profileDetails: {
    paddingTop: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    width: '100%',
  },
  statsColumn: {
    flex: 1,
    paddingRight: 12,
  },
  bioContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  bioLabel: {
    fontSize: 11,
    color: colors.tertiary,
    marginBottom: 8,
  },
  bioText: {
    fontSize: 14,
    color: colors.primary,
    lineHeight: 20,
    marginBottom: 0,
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
    marginTop: 24,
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
