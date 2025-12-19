/* eslint-disable prettier/prettier */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Import tab screens
import HomeTab from '../screens/HomeTab';
import RegimenTab from '../screens/RegimenTab';
import TimelineTab from '../screens/TimelineTab';
import SupportTab from '../screens/SupportTab';
import { colors } from '../../theme/colors';

const Tab = createBottomTabNavigator();

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        headerShown: false,
        tabBarItemStyle: styles.tabBarItem,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabIconContainer}>
              <View style={[styles.iconBackground, focused && styles.activeIconBackground]}>
                <Ionicons
                  name="home-outline"
                  size={20}
                  color={focused ? colors.tabBar.active : colors.tabBar.inactive}
                />
              </View>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Regimen"
        component={RegimenTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabIconContainer}>
              <View style={[styles.iconBackground, focused && styles.activeIconBackground]}>
                <Ionicons
                  name="analytics-outline"
                  size={20}
                  color={focused ? colors.tabBar.active : colors.tabBar.inactive}
                />
              </View>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Timeline"
        component={TimelineTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabIconContainer}>
              <View style={[styles.iconBackground, focused && styles.activeIconBackground]}>
                <Ionicons
                  name="time-outline"
                  size={20}
                  color={focused ? colors.tabBar.active : colors.tabBar.inactive}
                />
              </View>
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Support"
        component={SupportTab}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={styles.tabIconContainer}>
              <View style={[styles.iconBackground, focused && styles.activeIconBackground]}>
                <Ionicons
                  name="chatbubble-ellipses-outline"
                  size={20}
                  color={focused ? colors.tabBar.active : colors.tabBar.inactive}
                />
              </View>
            </View>
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 0,
    elevation: 0,
    backgroundColor: colors.backgroundGradient.start,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    paddingBottom: 20,
    height: 72,
  },
  tabBarItem: {
    height: 60,
    paddingTop: 12,
    paddingBottom: 12,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBackground: {
    width: 48,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconBackground: {
    backgroundColor: colors.primaryButtonGradient.start,
  },
});

export default MainTabNavigator;
