import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';

const TicketCard = ({ title, description, onPress }) => (
  <TouchableOpacity style={styles.ticketCard} onPress={onPress}>
    <View style={styles.ticketContent}>
      <H2Text style={styles.ticketTitle}>{title}</H2Text>
      <BodyText style={styles.ticketDescription}>{description}</BodyText>
    </View>
    <Ionicons name="chevron-forward" size={24} color="#1E2A47" />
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

  const handleBack = () => {
    navigation.goBack();
  };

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
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#1E2A47" />
          </TouchableOpacity>
          <H1Text style={styles.headerTitle}>Previous tickets</H1Text>
        </View>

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

        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Type here to create new ticket"
              value={newTicket}
              onChangeText={setNewTicket}
              multiline
            />
            <TouchableOpacity 
              style={styles.sendButton} 
              onPress={handleCreateTicket}
            >
              <Ionicons 
                name="send" 
                size={20} 
                color={newTicket.trim() ? "#1E2A47" : "#6B6B6B"} 
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  backButton: {
    marginRight: 16,
  },
  headerTitle: {
    fontSize: 24,
    color: '#1E2A47',
    marginBottom: 0,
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
    color: '#1E2A47',
    marginBottom: 4,
  },
  ticketDescription: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 0,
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
    backgroundColor: '#F5F7F0',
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