import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, H3Text } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Sample profile image from Unsplash
const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

const IconContainer = ({ name }) => (
  <View style={styles.optionIcon}>
    <Ionicons name={name} size={24} color="#1E2A47" />
  </View>
);

const SupportTab = ({ navigation }) => {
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

  const handleOptionPress = (option) => {
    switch (option) {
      case 'chat':
        navigation.navigate('Chat');
        break;
      case 'video':
        navigation.navigate('VideoConsultation');
        break;
      case 'tickets':
        navigation.navigate('PreviousTickets');
        break;
    }
  };

  const supportOptions = [
    {
      title: 'Chat with us',
      description: 'start a conversation with our support team',
      leftElement: <IconContainer name="chatbubble-outline" />,
      onPress: () => handleOptionPress('chat')
    },
    {
      title: 'Video consultation',
      description: 'Set up a video call with our healthcare consultant',
      leftElement: <IconContainer name="videocam-outline" />,
      onPress: () => handleOptionPress('video')
    },
    {
      title: 'Previous tickets',
      description: 'review your past support requests with us',
      leftElement: <IconContainer name="document-text-outline" />,
      onPress: () => handleOptionPress('tickets')
    }
  ];

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <View>
              <H2Text style={styles.greeting}>How can we help you,{'\n'}{userData?.user?.profileData?.firstName || 'there'}!</H2Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity 
                style={styles.profileButton}
                onPress={() => navigation.navigate('Profile')}
              >
                <Image 
                  source={{ uri: PROFILE_IMAGE }} 
                  style={styles.profileImage}
                />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <H3Text style={styles.sectionTitle}>Support options</H3Text>
            <MultipleInfoCard 
              items={supportOptions}
              touchable={true}
            />
          </View>
        </ContentContainer>
      </ScrollView>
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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'regular',
    color: '#1E2A47',
    marginBottom: 0,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F7F0',
    alignItems: 'center',
    justifyContent: 'center',
  }
});

export default SupportTab; 