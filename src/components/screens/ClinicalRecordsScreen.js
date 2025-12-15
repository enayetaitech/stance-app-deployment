import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { H2Text, H3Text } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { getUserProfile } from '../../utils/network';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ClinicalRecordsScreen = ({ navigation }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        const response = await getUserProfile(data.user._id);
        console.log('response', response?.user);
        setUserProfile(response?.user);
      }
    } catch (error) {
      console.log('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const visitSummaryDetails = [
    {
      description: 'Consultant',
      title: userProfile?.profileData?.consultant?.profileData
        ? `${userProfile.profileData.consultant.profileData.firstName} ${userProfile.profileData.consultant.profileData.lastName + ' - ' + userProfile.profileData.consultant.profileData.specialization + ' (' + userProfile.profileData.consultant.profileData.designation + ')' || ''}`
        : 'Not assigned',
    },
    {
      description: 'Center',
      title:
        userProfile?.profileData?.centers?.[0]?.name +
          ' - ' +
          userProfile?.profileData?.centers?.[0]?.address?.street +
          ', ' +
          userProfile?.profileData?.centers?.[0]?.address?.city +
          ', ' +
          userProfile?.profileData?.centers?.[0]?.address?.state +
          ' - ' +
          userProfile?.profileData?.centers?.[0]?.address?.zip || 'Not assigned',
    },
    {
      description: 'Date',
      title: userProfile?.profileData?.dob
        ? new Date(userProfile.profileData.dob * 1000).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : 'Not assigned',
    },
    {
      description: 'Treatment plan',
      title:
        userProfile?.profileData?.consultant?.profileData?.services?.[0]?.name +
          ': ' +
          userProfile?.profileData?.consultant?.profileData?.services?.[0]?.description ||
        'Not assigned',
    },
  ];

  const clinicalFeedbackOptions = [
    {
      description: 'What information do you want to provide?',
      title: 'Choose an option',
      onPress: () => console.log('Provide information'),
    },
    {
      description: 'Any further observations?',
      title: 'Tap here to provide input',
      onPress: () => console.log('Add observations'),
    },
  ];

  return (
    <GradientLayout>
      <ScreenHeader title="Clinical records" />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.section}>
              <H3Text style={styles.sectionTitle}>1st visit summary</H3Text>
              <MultipleInfoCard inverted={true} items={visitSummaryDetails} />
            </View>

            <View style={styles.section}>
              <H3Text style={styles.sectionTitle}>Clinical feedback</H3Text>
              <MultipleInfoCard items={clinicalFeedbackOptions} touchable={true} inverted={true} />
            </View>
          </ScrollView>
        )}
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
});

export default ClinicalRecordsScreen;
