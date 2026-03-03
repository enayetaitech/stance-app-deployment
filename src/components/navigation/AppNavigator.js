/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
// eslint-disable-next-line prettier/prettier
import { BodyText } from '../ui-atoms/Typography';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { setNavigationRef } from '../../utils/navigation';

import BookAppointmentScreen from '../screens/BookAppointmentScreen';
import BookingConfirmationScreen from '../screens/BookingConfirmationScreen';
import BookingDetailsScreen from '../screens/BookingDetailsScreen';
import UserFeedbackScreen from '../screens/UserFeedbackScreen';
import RegimenDetailsScreen from '../screens/RegimenDetailsScreen';
import MainTabNavigator from './MainTabNavigator';
import VideoConsultationScreen from '../screens/VideoConsultationScreen';
import ChatScreen from '../screens/ChatScreen';
import PreviousTicketsScreen from '../screens/PreviousTicketsScreen';
import ChatDetailScreen from '../screens/ChatDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import EditProfileScreen from '../screens/EditProfileScreen';
import PaymentsScreen from '../screens/PaymentsScreen';
import ClinicalRecordsScreen from '../screens/ClinicalRecordsScreen';
import UploadsScreen from '../screens/UploadsScreen';
import LoginScreen from '../screens/LoginScreen';
import OTPScreen from '../screens/OTPScreen';
import UserDetailsScreen from '../screens/UserDetailsScreen';
import PhoneVerificationScreen from '../screens/PhoneVerificationScreen';
import BookUserFormScreen from '../screens/BookUserFormScreen';
import PaymentSuccessScreen from '../screens/PaymentSuccessScreen';
import PaymentProcessingScreen from '../screens/PaymentProcessingScreen';
import FeedbackSuccessScreen from '../screens/FeedbackSuccessScreen';
import SupportTab from '../screens/SupportTab';
import HomeTab from '../screens/HomeTab';
import TimelineTab from '../screens/TimelineTab';
import RegimenTab from '../screens/RegimenTab';
import GoalDetailsScreen from '../screens/GoalDetailsScreen';
import MetricDetailScreen from '../screens/MetricDetailScreen';
import BodyMetricsListScreen from '../screens/BodyMetricsListScreen';
import CalendarScreen from '../screens/CalendarScreen';
import AppointmentEditScreen from '../screens/AppointmentEditScreen';
import PreferredTimeScreen from '../screens/PreferredTimeScreen';
import OnlineBookingFlow from '../screens/OnlineBooking/OnlineBookingFlow';
import InPersonBookingFlow from '../screens/InPersonBooking/InPersonBookingFlow';
import YourConcernScreen from '../screens/YourConcernScreen';

// Create navigators
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Main app navigator
const AppNavigator = () => {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // TEMPORARY: Uncomment one of these lines to test the new screens
      // setInitialRoute('YourConcern'); // Test YourConcern screen
      // setInitialRoute('FeedbackSuccess'); // Test FeedbackSuccess screen

      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('userData');

      if (token && userData) {
        const parsedUserData = JSON.parse(userData);
        if (parsedUserData.user?.profileData?.firstName) {
          setInitialRoute('MainTabs');
        } else {
          setInitialRoute('UserDetails');
        }
      } else {
        setInitialRoute('PhoneVerification');
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
      setInitialRoute('PhoneVerification');
    }
  };

  if (!initialRoute) {
    return (
      <View style={styles.placeholderContainer}>
        <ActivityIndicator size="large" color="#132644" />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { flex: 1 },
      }}
      initialRouteName={initialRoute}
    >
      <Stack.Screen name="PhoneVerification" component={PhoneVerificationScreen} />
      <Stack.Screen name="BookUserForm" component={BookUserFormScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="OTP" component={OTPScreen} />
      <Stack.Screen name="UserDetails" component={UserDetailsScreen} />
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Home" component={HomeTab} />
      <Stack.Screen name="Timeline" component={TimelineTab} />
      <Stack.Screen name="Regimen" component={RegimenTab} />
      <Stack.Screen name="Support" component={SupportTab} />
      <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
      <Stack.Screen name="BookingConfirmation" component={BookingConfirmationScreen} />
      <Stack.Screen name="BookingDetails" component={BookingDetailsScreen} />
      <Stack.Screen name="PaymentProcessing" component={PaymentProcessingScreen} />
      <Stack.Screen name="PaymentSuccess" component={PaymentSuccessScreen} />
      <Stack.Screen name="UserFeedback" component={UserFeedbackScreen} />
      <Stack.Screen name="YourConcern" component={YourConcernScreen} />
      <Stack.Screen name="FeedbackSuccess" component={FeedbackSuccessScreen} />
      <Stack.Screen name="RegimenDetails" component={RegimenDetailsScreen} />
      <Stack.Screen name="VideoConsultation" component={VideoConsultationScreen} />
      <Stack.Screen name="Chat" component={ChatScreen} />
      <Stack.Screen name="PreviousTickets" component={PreviousTicketsScreen} />
      <Stack.Screen name="ChatDetail" component={ChatDetailScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="Payments" component={PaymentsScreen} />
      <Stack.Screen name="ClinicalRecords" component={ClinicalRecordsScreen} />
      <Stack.Screen name="Uploads" component={UploadsScreen} />
      <Stack.Screen name="GoalDetails" component={GoalDetailsScreen} />
      <Stack.Screen name="MetricDetailScreen" component={MetricDetailScreen} />
      <Stack.Screen name="BodyMetricsListScreen" component={BodyMetricsListScreen} />
      <Stack.Screen name="Calendar" component={CalendarScreen} />
      <Stack.Screen name="AppointmentEdit" component={AppointmentEditScreen} />
      <Stack.Screen name="PreferredTime" component={PreferredTimeScreen} />
      <Stack.Screen name="OnlineBookingFlow" component={OnlineBookingFlow} />
      <Stack.Screen name="InPersonBookingFlow" component={InPersonBookingFlow} />
    </Stack.Navigator>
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
