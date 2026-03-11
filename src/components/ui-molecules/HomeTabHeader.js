import React from 'react';
import { View, TouchableOpacity, Image } from 'react-native';
import { H1Text } from '../ui-atoms/Typography';
import { Ionicons } from '@expo/vector-icons';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';

const PROFILE_IMAGE =
  'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

const getGreeting = () => {
  const hour = new Date().getHours();
  console.log('hour', hour)
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  if (hour < 21) return 'Good Evening';
  return 'Good Night';
};

const HomeTabHeader = ({ userData, onProfilePress }) => {
  return (
    <View style={[twStyles.row, twStyles['space-between'], twStyles['mb-20']]}>
      <View>
        <H1Text style={{ fontSize: 20 }}>
          {getGreeting()},{'\n'}
          {userData?.user?.profileData?.firstName || 'User'}!
        </H1Text>
      </View>
      <View style={twStyles.row}>
        <TouchableOpacity
          style={[
            twStyles.center,
            {
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: 'white',
              marginLeft: 8,
              borderWidth: 1,
              borderColor: '#E0E0E0',
            },
          ]}
        >
          <Ionicons name="calendar-clear-outline" size={20} color={colors.primary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            twStyles.center,
            {
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: '#E0E0E0',
              marginLeft: 8,
              overflow: 'hidden',
            },
          ]}
          onPress={onProfilePress}
        >
          <Image
            source={{ uri: userData?.user?.profileData?.profilePicture || PROFILE_IMAGE }}
            style={{ width: 40, height: 40, borderRadius: 20 }}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default HomeTabHeader;
