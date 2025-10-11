import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { SAMPLE_CHAT_DATA } from '../../utils/constants';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import DashedDivider from '../ui-atoms/Divider';

const ChatCard = ({ chat, onPress }) => (
  <TouchableOpacity 
    onPress={onPress}
  >
    <View style={[ twStyles.row ]} >
      <Image source={{ uri: chat.image }} style={{ width: 40, height: 40, borderRadius: 4, marginRight: 12 }} />
      <View style={[twStyles.container, twStyles["mb-4"]]}>
        <BodyText style={[twStyles["mb-4"]]}>{chat.lastMessage}</BodyText>
        <SmallText>{chat.timestamp}</SmallText>
      </View>
    </View>
    <DashedDivider style={[twStyles["my-12"]]} />
  </TouchableOpacity>
);

const ChatScreen = ({ navigation }) => {
  const handleChatPress = (chat) => {
    navigation.navigate('ChatDetail', { chatId: chat.id, title: chat.title });
  };

  return (
    <GradientLayout>
      <ScreenHeader
        title="Chat with us"
        actionItems={
          <>
            <TouchableOpacity style={[twStyles["p-8"]]}>
              <Ionicons name="search" size={24} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity style={[twStyles["p-8"]]}>
              <Ionicons name="ellipsis-vertical" size={24} color={colors.primary} />
            </TouchableOpacity>
          </>
        }
      />
      <ScrollView 
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={[twStyles.container, twStyles["p-16"]]}>
          <View style={[twStyles["mb-12"], twStyles["mt-20"]]}>
            {SAMPLE_CHAT_DATA.map(chat => (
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
        style={[
          {
            position: 'absolute',
            right: 20,
            bottom: 20,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.primary,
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
          }
        ]}
        onPress={() => handleChatPress({ id: 'new', title: 'New Chat' })}
      >
        <Ionicons name="chatbubble-outline" size={24} color={colors.white} />
      </TouchableOpacity>
    </GradientLayout>
  );
};

export default ChatScreen; 