import React from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import DashedDivider from '../ui-atoms/Divider';

// Sample profile image from Unsplash
const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

const SupportOption = ({ icon, title, description, onPress }) => (
  <TouchableOpacity style={styles.optionCard} onPress={onPress}>
    <View style={styles.optionContent}>
      <View style={styles.optionIcon}>
        <Ionicons name={icon} size={24} color="#1E2A47" />
      </View>
      <View style={styles.optionText}>
        <H2Text style={styles.optionTitle}>{title}</H2Text>
        <BodyText style={styles.optionDescription}>{description}</BodyText>
      </View>
    </View>
    <Ionicons name="chevron-forward" size={24} color="#1E2A47" />
  </TouchableOpacity>
);

const SupportTab = ({ navigation }) => {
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

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <View style={styles.greetingContainer}>
              <H1Text style={styles.greeting}>How can we help you,</H1Text>
              <H1Text style={styles.name}>Julius!</H1Text>
            </View>
            <Image 
              source={{ uri: PROFILE_IMAGE }}
              style={styles.profileImage}
            />
          </View>

          <H2Text style={styles.sectionTitle}>Support options</H2Text>

          <View style={styles.optionsContainer}>
            <SupportOption
              icon="chatbubble-outline"
              title="Chat with us"
              description="start a conversation with our support team"
              onPress={() => handleOptionPress('chat')}
            />
            <DashedDivider />
            <SupportOption
              icon="videocam-outline"
              title="Video consultation"
              description="Set up a video call with our healthcare consultant"
              onPress={() => handleOptionPress('video')}
            />
            <DashedDivider />
            <SupportOption
              icon="document-text-outline"
              title="Previous tickets"
              description="review your past support requests with us"
              onPress={() => handleOptionPress('tickets')}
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
    alignItems: 'flex-start',
    marginBottom: 40,
  },
  greetingContainer: {
    flex: 1,
  },
  greeting: {
    fontSize: 28,
    color: '#1E2A47',
    marginBottom: 4,
  },
  name: {
    fontSize: 28,
    color: '#1E2A47',
    marginBottom: 0,
  },
  profileImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginLeft: 16,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  },
  optionsContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F5F7F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 0,
  },
});

export default SupportTab; 