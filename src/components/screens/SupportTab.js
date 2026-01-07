import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, H3Text } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import SessionTypeModal from '../ui-molecules/SessionTypeModal';
import { colors } from '../../theme/colors';

const IconContainer = ({ name }) => (
  <View style={styles.optionIcon}>
    <Ionicons name={name} size={24} color={colors.primary} />
  </View>
);

const SupportTab = ({ navigation }) => {
  const [userData, setUserData] = useState(null);
  const [showSessionTypeModal, setShowSessionTypeModal] = useState(false);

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

  const handleOptionPress = (option) => {
    switch (option) {
      case 'chat':
        navigation.navigate('Chat');
        break;
      case 'video':
        setShowSessionTypeModal(true);
        break;
      case 'tickets':
        navigation.navigate('PreviousTickets');
        break;
    }
  };

  const handleInPersonSelect = async () => {
    setShowSessionTypeModal(false);

    // Get patient and organization info from stored data
    const patientId = userData?.user?._id || '';
    const organizationId = userData?.user?.profileData?.organization?._id || '';

    navigation.navigate('InPersonBookingFlow', {
      patientId,
      organizationId,
    });
  };

  const handleOnlineSelect = () => {
    setShowSessionTypeModal(false);
    navigation.navigate('OnlineBookingFlow');
  };

  const supportOptions = [
    {
      title: 'Chat with us',
      description: 'start a conversation with our support team',
      leftElement: <IconContainer name="chatbubble-outline" />,
      onPress: () => handleOptionPress('chat'),
    },
    {
      title: 'Video consultation',
      description: 'Set up a video call with our healthcare consultant',
      leftElement: <IconContainer name="videocam-outline" />,
      onPress: () => handleOptionPress('video'),
    },
    {
      title: 'Previous tickets',
      description: 'review your past support requests with us',
      leftElement: <IconContainer name="document-text-outline" />,
      onPress: () => handleOptionPress('tickets'),
    },
  ];

  return (
    <GradientLayout>
      <View style={styles.container}>
        <TabScreenHeader
          title="How can we help you,"
          subtitle={`${userData?.user?.profileData?.firstName || 'there'}?`}
          onProfilePress={() => navigation.navigate('Profile')}
        />

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <H3Text style={styles.sectionTitle}>Support options</H3Text>
            <MultipleInfoCard items={supportOptions} touchable={true} />
          </View>
        </ScrollView>
      </View>

      <SessionTypeModal
        visible={showSessionTypeModal}
        onClose={() => setShowSessionTypeModal(false)}
        onSelectInPerson={handleInPersonSelect}
        onSelectOnline={handleOnlineSelect}
        hideInPerson={true}
      />
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  section: {
    marginTop: 24,
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 16,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default SupportTab;
