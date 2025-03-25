import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet } from 'react-native';
import { BodyText } from '../ui-atoms/Typography';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

// Import screens
import HomeTab from '../screens/HomeTab';
import BookAppointmentScreen from '../screens/BookAppointmentScreen';
import BookingCrosscheckScreen from '../screens/BookingCrosscheckScreen';
import BookingConfirmedScreen from '../screens/BookingConfirmedScreen';
import UserFeedbackScreen from '../screens/UserFeedbackScreen';
import RegimenDetailsScreen from '../screens/RegimenDetailsScreen';
import MainTabNavigator from './MainTabNavigator';
import VideoConsultationScreen from '../screens/VideoConsultationScreen';
import ChatScreen from '../screens/ChatScreen';
import PreviousTicketsScreen from '../screens/PreviousTicketsScreen';
import ChatDetailScreen from '../screens/ChatDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import PaymentsScreen from '../screens/PaymentsScreen';
import ClinicalRecordsScreen from '../screens/ClinicalRecordsScreen';
import LoginScreen from '../screens/LoginScreen';
import OTPScreen from '../screens/OTPScreen';

// Create navigators
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();


// Main app navigator
const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="OTP" component={OTPScreen} />
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
        <Stack.Screen name="BookingCrosscheck" component={BookingCrosscheckScreen} />
        <Stack.Screen name="BookingConfirmed" component={BookingConfirmedScreen} />
        <Stack.Screen name="UserFeedback" component={UserFeedbackScreen} />
        <Stack.Screen name="RegimenDetails" component={RegimenDetailsScreen} />
        <Stack.Screen name="VideoConsultation" component={VideoConsultationScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="PreviousTickets" component={PreviousTicketsScreen} />
        <Stack.Screen name="ChatDetail" component={ChatDetailScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Payments" component={PaymentsScreen} />
        <Stack.Screen name="ClinicalRecords" component={ClinicalRecordsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    height: 60,
    paddingBottom: 20,
  },
  tabLabel: {
    fontSize: 12,
    marginBottom: 0,
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7F0',
  },
});

export default AppNavigator; 