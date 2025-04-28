import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, H3Text } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';

const TicketCard = ({ title, description, onPress }) => (
  <TouchableOpacity style={styles.ticketCard} onPress={onPress}>
    <View style={styles.ticketContent}>
      <H3Text style={styles.ticketTitle}>{title}</H3Text>
      <BodyText style={styles.ticketDescription}>{description}</BodyText>
    </View>
    <Ionicons name="chevron-forward" size={24} color={colors.primary} />
  </TouchableOpacity>
);

const PreviousTicketsScreen = ({ navigation }) => {
  const [newTicket, setNewTicket] = useState('');

  const tickets = [
    {
      id: 1,
      title: "Scheduling Physiotherapy session",
      description: "Physiotherapy, preferably with Dr. Arjun"
    },
    {
      id: 2,
      title: "Cancelling appointment",
      description: "thank you so much and apologies for the last minute update."
    },
    {
      id: 3,
      title: "Tips for regimen exercises",
      description: "Physiotherapy, preferably with Dr. Arjun"
    }
  ];

  const handleTicketPress = (ticket) => {
    console.log('Selected ticket:', ticket);
    // Handle navigation to ticket details
  };

  const handleCreateTicket = () => {
    if (newTicket.trim()) {
      console.log('Creating new ticket:', newTicket);
      setNewTicket('');
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Previous tickets" />
      <View style={styles.container}>
        <ScrollView 
          style={styles.ticketsContainer}
          showsVerticalScrollIndicator={false}
        >
          <ContentContainer style={styles.ticketsContent}>
            {tickets.map(ticket => (
              <TicketCard
                key={ticket.id}
                title={ticket.title}
                description={ticket.description}
                onPress={() => handleTicketPress(ticket)}
              />
            ))}
          </ContentContainer>
        </ScrollView>

      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  ticketsContainer: {
    flex: 1,
  },
  ticketsContent: {
    padding: 20,
    paddingBottom: 32,
  },
  ticketCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  ticketContent: {
    flex: 1,
  },
  ticketTitle: {
    fontSize: 16,
    color: colors.primary,
    marginBottom: 4,
  },
  ticketDescription: {
    fontSize: 14,
    color: colors.tertiary,
    marginBottom: 0,
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.borderGradient.start,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.active,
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

export default PreviousTicketsScreen; 