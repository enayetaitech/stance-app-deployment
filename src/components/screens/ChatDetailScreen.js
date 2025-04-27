import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, TextInput, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { PROFILE_IMAGE, STAFF_IMAGE } from '../../utils/constants';


const MessageBubble = ({ message, isUser }) => (
  <View style={styles.messageRow}>
    {!isUser && (
      <Image 
        source={{ uri: PROFILE_IMAGE }}
        style={styles.avatar}
      />
    )}
    <View style={[
      styles.messageBubble,
      isUser ? styles.userMessage : styles.supportMessage
    ]}>
      <BodyText style={[
        styles.messageText,
        isUser ? styles.userMessageText : styles.supportMessageText
      ]}>{message}</BodyText>
    </View>
    {isUser && (
      <Image 
        source={{ uri: STAFF_IMAGE }}
        style={styles.avatar}
      />
    )}
  </View>
);

const ChatDetailScreen = ({ navigation, route }) => {
  const [message, setMessage] = useState('');
  const { title } = route.params;
  
  // Sample chat messages
  const messages = [
    {
      id: 1,
      text: "Hi there, I have been experiencing a neck pain of sorts for the last couple of days.",
      isUser: true
    },
    {
      id: 2,
      text: "I am really sorry to hear about that. Have you tried any home remedies?",
      isUser: false
    },
    {
      id: 3,
      text: "No, nothing. Can you schedule an appointment for tomorrow?",
      isUser: true
    },
    {
      id: 4,
      text: "Surely. What session would you want to schedule?",
      isUser: false
    },
    {
      id: 5,
      text: "Physiotherapy, preferably with Dr. Arjun",
      isUser: true
    }
  ];

  const handleSendMessage = () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  return (
    <GradientLayout>
      <KeyboardAvoidingView 
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScreenHeader title={title} />

        <ScrollView 
          style={styles.messagesContainer}
          showsVerticalScrollIndicator={false}
        >
          <ContentContainer style={styles.messagesContent}>
            {messages.map((msg, index) => (
              <React.Fragment key={msg.id}>
                <MessageBubble
                  message={msg.text}
                  isUser={msg.isUser}
                />
              </React.Fragment>
            ))}
          </ContentContainer>
        </ScrollView>

        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Send a message"
              value={message}
              onChangeText={setMessage}
              multiline
            />
            <TouchableOpacity 
              style={styles.sendButton} 
              onPress={handleSendMessage}
            >
              <Ionicons 
                name="paper-plane-outline"
                size={20} 
                color={message.trim() ? "#1E2A47" : "#6B6B6B"} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 20,
    paddingBottom: 32,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  messageBubble: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    maxWidth: '80%',
  },
  userMessage: {
    backgroundColor: '#1E2A47',
    marginLeft: 'auto',
    marginRight: 12,
  },
  supportMessage: {
    backgroundColor: '#FFFFFF',
    marginRight: 'auto',
    marginLeft: 12,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 0,
  },
  userMessageText: {
    color: '#FFFFFF',
  },
  supportMessageText: {
    color: '#1E2A47',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  messageDivider: {
    marginVertical: 16,
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingTop: 8,
    paddingBottom: 8,
  },
  sendButton: {
    marginLeft: 12,
    padding: 8,
  },
});

export default ChatDetailScreen; 