import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import { TextButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { PROFILE_IMAGE, SAMPLE_SINGLE_CONVERSATION, STAFF_IMAGE } from '../../utils/constants';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';

const MessageBubble = ({ message, isUser, timestamp }) => (
  <View style={[twStyles.row, { marginBottom: 16 }]}>
    {!isUser && (
      <Image
        source={{ uri: PROFILE_IMAGE }}
        style={{ width: 32, height: 32, borderRadius: 16, marginRight: 12 }}
      />
    )}
    <View
      style={[
        twStyles['py-8'],
        twStyles['px-12'],
        {
          flex: 1,
          borderRadius: 12,
          maxWidth: '80%',
          backgroundColor: isUser ? colors.accent : colors.white,
          alignSelf: isUser ? 'flex-end' : 'flex-start',
          marginLeft: isUser ? 0 : 12,
          marginRight: isUser ? 12 : 0,
        },
      ]}
    >
      <BodyText style={{ color: colors.primary }}>{message}</BodyText>
      <SmallText style={[twStyles['mt-4'], twStyles['text-right'], { fontSize: 10 }]}>
        {timestamp}
      </SmallText>
    </View>
    {isUser && (
      <Image source={{ uri: STAFF_IMAGE }} style={{ width: 32, height: 32, borderRadius: 16 }} />
    )}
  </View>
);

const ChatDetailScreen = ({ navigation, route }) => {
  const [message, setMessage] = useState('');
  const { title } = route.params;
  const messages = SAMPLE_SINGLE_CONVERSATION;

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

        <ScrollView style={styles.messagesContainer} showsVerticalScrollIndicator={false}>
          <ContentContainer style={[twStyles.container, twStyles['p-16']]}>
            <View style={[twStyles['mb-12'], twStyles['mt-12']]}>
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg.text}
                  isUser={msg.isUser}
                  timestamp={msg.timestamp}
                />
              ))}
            </View>
          </ContentContainer>
        </ScrollView>

        <View style={[styles.inputContainer, twStyles['p-16']]}>
          <View
            style={[
              twStyles.row,
              {
                backgroundColor: colors.white,
                borderRadius: 24,
                paddingHorizontal: 16,
                paddingVertical: 8,
              },
            ]}
          >
            <TextInput
              style={[
                twStyles.container,
                {
                  fontSize: 16,
                  maxHeight: 100,
                  paddingTop: 8,
                  paddingBottom: 8,
                },
              ]}
              placeholder="Send a message"
              value={message}
              onChangeText={setMessage}
              multiline
            />
            <TextButton
              title=""
              onPress={handleSendMessage}
              style={{ marginLeft: 12 }}
              textStyle={{ color: message.trim() ? colors.primary : colors.secondary }}
            >
              <Ionicons
                name="paper-plane-outline"
                size={20}
                color={message.trim() ? colors.primary : colors.secondary}
              />
            </TextButton>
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
  inputContainer: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});

export default ChatDetailScreen;
