import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';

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

  const handleLogout = () => {
    // Handle logout logic here
    console.log('Logging out...');
  };

  const profileOptions = [
    {
      description: 'Clinical records',
      leftElement: <Ionicons name="document-text-outline" size={20} color="#1E2A47" />,
      onPress: () => navigation.navigate('ClinicalRecords')
    },
    {
      description: 'My Appointments',
      leftElement: <Ionicons name="calendar-outline" size={20} color="#1E2A47" />,
      onPress: () => console.log('My Appointments')
    },
    {
      description: 'Payments',
      leftElement: <Ionicons name="card-outline" size={20} color="#1E2A47" />,
      onPress: () => navigation.navigate('Payments')
    },
    {
      description: 'My Regimen list',
      leftElement: <Ionicons name="list-outline" size={20} color="#1E2A47" />,
      onPress: () => console.log('My Regimen list')
    }
  ];

  return (
    <GradientLayout>
      <ScreenHeader title="Your Profile" />
      <View style={styles.container}>

        <ContentContainer style={styles.profileCard}>
          <View style={styles.profileInfo}>
            <Image
              source={{ uri: userData?.user?.profileData?.profileImage || 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80' }}
              style={styles.profileImage}
            />
            <View style={styles.detailsContainer}>
              <H2Text style={styles.userName}>{`${userData?.user?.profileData?.firstName || ''} ${userData?.user?.profileData?.lastName || ''}`}</H2Text>
              <View style={styles.statsGrid}>
                <View style={styles.statsColumn}>
                  <DetailItem value={`${userData?.user?.profileData?.age || '--'}y`} label="age" />
                  <DetailItem value={userData?.user?.profileData?.gender || '--'} label="gender" />
                </View>
                <View style={styles.statsColumn}>
                  <DetailItem value={`${userData?.user?.profileData?.weight || '--'}kg`} label="weight" />
                  <DetailItem value={userData?.user?.profileData?.bloodGroup || '--'} label="blood group" />
                </View>
                <View style={styles.statsColumn}>
                  <DetailItem value={`${userData?.user?.profileData?.height || '--'}cm`} label="height" />
                </View>
              </View>
            </View>
          </View>
        </ContentContainer>

        <View style={styles.section}>
          <H2Text style={styles.sectionTitle}>Profile details</H2Text>
          <MultipleInfoCard 
            items={profileOptions}
            touchable={true}
          />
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
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#1E2A47',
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
    color: '#1E2A47',
    fontSize: 16,
    marginBottom: 0,
  },
});

export default ProfileScreen; 