import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';

// Sample chat data
const CHATS = [
  {
    id: 1,
    title: "Neck pain consultation",
    lastMessage: "Physiotherapy, preferably with Dr. Arjun",
    timestamp: "2 mins ago",
    unread: true
  },
  {
    id: 2,
    title: "Booking confirmation",
    lastMessage: "Your appointment has been confirmed for tomorrow at 10:00 AM",
    timestamp: "1 hour ago",
    unread: false
  },
  {
    id: 3,
    title: "Exercise routine clarification",
    lastMessage: "Please follow the routine as prescribed by Dr. Raj",
    timestamp: "Yesterday",
    unread: false
  }
];

const ChatCard = ({ chat, onPress }) => (
  <TouchableOpacity style={styles.chatCard} onPress={onPress}>
    <View style={styles.chatInfo}>
      <View style={styles.chatHeader}>
        <H2Text style={styles.chatTitle}>{chat.title}</H2Text>
        <BodyText style={styles.timestamp}>{chat.timestamp}</BodyText>
      </View>
      <BodyText 
        style={[
          styles.lastMessage,
          chat.unread && styles.unreadMessage
        ]}
        numberOfLines={1}
      >
        {chat.lastMessage}
      </BodyText>
    </View>
    <Ionicons name="chevron-forward" size={24} color="#1E2A47" />
  </TouchableOpacity>
);

const ChatScreen = ({ navigation }) => {
  const handleChatPress = (chat) => {
    navigation.navigate('ChatDetail', { chatId: chat.id, title: chat.title });
  };

  const handleBack = () => {
    navigation.goBack();
  };

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <View style={styles.headerTitleContainer}>
              <TouchableOpacity style={styles.backButton} onPress={handleBack}>
                <Ionicons name="arrow-back" size={24} color="#1E2A47" />
              </TouchableOpacity>
              <H1Text style={styles.headerTitle}>Messages</H1Text>
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="search" size={24} color="#1E2A47" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="ellipsis-vertical" size={24} color="#1E2A47" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.chatsContainer}>
            {CHATS.map(chat => (
              <ChatCard
                key={chat.id}
                chat={chat}
                onPress={() => handleChatPress(chat)}
              />
            ))}
          </View>
        </ContentContainer>
      </ScrollView>

      <TouchableOpacity 
        style={styles.fab}
        onPress={() => handleChatPress({ id: 'new', title: 'New Chat' })}
      >
        <Ionicons name="chatbubble-outline" size={24} color="#FFFFFF" />
      </TouchableOpacity>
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
  headerTitle: {
    fontSize: 28,
    color: '#1E2A47',
    marginBottom: 0,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 16,
  },
  iconButton: {
    padding: 8,
  },
  chatsContainer: {
    gap: 12,
  },
  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
  },
  chatInfo: {
    flex: 1,
    marginRight: 12,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatTitle: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 0,
  },
  timestamp: {
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 0,
  },
  lastMessage: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 0,
  },
  unreadMessage: {
    color: '#1E2A47',
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#1E2A47',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
});

export default ChatScreen; 