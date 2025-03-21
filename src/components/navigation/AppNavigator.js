import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet } from 'react-native';
import { BodyText } from '../ui-atoms/Typography';

// Import screens
import HomeTab from '../screens/HomeTab';
import BookAppointmentScreen from '../screens/BookAppointmentScreen';

// Create navigators
const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Tab bar icon components
const HomeIcon = ({ focused }) => (
  <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
    <View style={styles.homeIcon} />
  </View>
);

const CalendarIcon = ({ focused }) => (
  <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
    <View style={styles.calendarIcon} />
  </View>
);

const ClockIcon = ({ focused }) => (
  <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
    <View style={styles.clockIcon} />
  </View>
);

const ChatIcon = ({ focused }) => (
  <View style={[styles.tabIcon, focused && styles.tabIconFocused]}>
    <View style={styles.chatIcon} />
  </View>
);

// Main tab navigator
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#1E2A47',
        tabBarInactiveTintColor: '#6B6B6B',
      }}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeTab} 
        options={{
          tabBarIcon: ({ focused }) => <HomeIcon focused={focused} />,
          tabBarLabel: ({ focused }) => (
            <BodyText style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
              Home
            </BodyText>
          ),
        }}
      />
      <Tab.Screen 
        name="Calendar" 
        component={PlaceholderScreen} 
        options={{
          tabBarIcon: ({ focused }) => <CalendarIcon focused={focused} />,
          tabBarLabel: ({ focused }) => (
            <BodyText style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
              Calendar
            </BodyText>
          ),
        }}
      />
      <Tab.Screen 
        name="History" 
        component={PlaceholderScreen} 
        options={{
          tabBarIcon: ({ focused }) => <ClockIcon focused={focused} />,
          tabBarLabel: ({ focused }) => (
            <BodyText style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
              History
            </BodyText>
          ),
        }}
      />
      <Tab.Screen 
        name="Chat" 
        component={PlaceholderScreen} 
        options={{
          tabBarIcon: ({ focused }) => <ChatIcon focused={focused} />,
          tabBarLabel: ({ focused }) => (
            <BodyText style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
              Chat
            </BodyText>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Placeholder screen for tabs that aren't implemented yet
const PlaceholderScreen = () => {
  return (
    <View style={styles.placeholderContainer}>
      <BodyText>Coming soon!</BodyText>
    </View>
  );
};

// Main app navigator
const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
        <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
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
  },
  tabIcon: {
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabIconFocused: {
    backgroundColor: '#F0F0F0',
    borderRadius: 12,
  },
  tabLabel: {
    fontSize: 12,
    color: '#6B6B6B',
    marginBottom: 0,
  },
  tabLabelFocused: {
    color: '#1E2A47',
    fontWeight: 'bold',
  },
  homeIcon: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: '#1E2A47',
    borderRadius: 2,
  },
  calendarIcon: {
    width: 16,
    height: 16,
    borderWidth: 2,
    borderColor: '#1E2A47',
    borderRadius: 2,
  },
  clockIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#1E2A47',
  },
  chatIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#1E2A47',
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F7F0',
  },
});

export default AppNavigator; 