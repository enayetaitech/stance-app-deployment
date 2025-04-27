import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity, Image, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoalCard } from '../ui-molecules/GoalCard';
import GradientLayout from '../layouts/GradientLayout';
import HealthChart from '../ui-molecules/HealthChart';
import { H1Text, H2Text, H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { Card } from '../ui-atoms/Card';
import { ErrorCard } from '../ui-molecules/ErrorCard';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import { Ionicons } from '@expo/vector-icons';
import { getGoalSets } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

/**
 * StatusFilter - Filter button component
 */
const StatusFilter = ({ title, active, onPress, onLayout }) => (
  <TouchableOpacity 
    style={[
      { 
        marginLeft: 8,
        borderRadius: 6,
        borderWidth: 1,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderColor: active ? colors.primary : colors.borderGradient.start,
        backgroundColor: active ? colors.info : '#FFFFFF',
      }
    ]} 
    onPress={onPress}
    onLayout={onLayout}
  >
    <SmallText style={{ 
      color: active ? colors.primary : colors.tertiary,
      fontFamily: fonts.dmSans.medium,
      fontWeight: active ? '500' : '400',
      marginBottom: 0,
    }}>
      {title}
    </SmallText>
  </TouchableOpacity>
);

const HomeTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState('active');
  const [isLoading, setIsLoading] = useState(true);
  const [goalSets, setGoalSets] = useState([]);
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const filterScrollRef = useRef(null);
  const filterPositions = useRef({}).current;

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        setUserData(data);
        await fetchGoalSets(data.user._id);
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const fetchGoalSets = async (patientId) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getGoalSets(patientId);
      setGoalSets(response.goalSets || []);
    } catch (error) {
      console.log('Error fetching goal sets:', error);
      setError(error.message || 'Failed to load goals');
      setGoalSets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookAppointment = () => {
    navigation.navigate('BookAppointment');
  };

  const handleGoalPress = (goalTitle) => {
    console.log('Goal pressed:', goalTitle);
  };

  const handleFilterPress = (filter) => {
    setActiveFilter(filter);
    if (filterScrollRef.current && filterPositions[filter]) {
      filterScrollRef.current.scrollTo({
        x: filterPositions[filter],
        animated: true
      });
    }
  };

  const handleFilterLayout = (filter, event) => {
    filterPositions[filter] = event.nativeEvent.layout.x;
  };

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  // Transform goal sets into the format expected by GoalCard
  const transformGoalSet = (goalSet) => {
    const goals = goalSet.goals || [];
    return {
      mainGoal: goalSet.name,
      dateRange: goals.length > 0 ? 
        `${new Date(goals[0].targetDate).toLocaleDateString()} - ${new Date(goals[goals.length - 1].targetDate).toLocaleDateString()}` : 
        'No date range',
      subGoals: goals.map(goal => ({
        title: goal.name,
        color: '#F5B041' // You might want to map this based on goal type or status
      })),
      progressRings: goals.map(goal => {
        const achievements = goal.achievements || [];
        const progress = achievements.length > 0 ? 
          (achievements[achievements.length - 1].achievement / goal.maxTarget) * 100 : 
          0;
        return {
          progress: Math.min(progress, 100),
          color: '#F5B041' // You might want to map this based on goal type or status
        };
      })
    };
  };

  // Filter goal sets based on active status
  const activeGoalSets = goalSets.filter(set => set.isActive);
  const completedGoalSets = goalSets.filter(set => !set.isActive);

  // Sample data for the health chart
  const strengthData = [110, 180, 140, 160, 200];
  const flexibilityData = [200, 140, 200, 170, 140];
  const monthLabels = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  if (isLoading) {
    return (
      <GradientLayout>
        <View style={[twStyles.container, twStyles.center]}>
          <BodyText>Loading...</BodyText>
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <View style={twStyles.container}>
        <TabScreenHeader
          title={`Good Afternoon,`}
          subtitle={`${userData?.user?.profileData?.firstName || 'User'}!`}
          rightActions={[
            {
              icon: 'calendar-clear-outline',
              onPress: () => {}
            }
          ]}
          onProfilePress={handleProfilePress}
          profileImage={userData?.user?.profileData?.profilePicture || PROFILE_IMAGE}
          useH1={true}
        />

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={twStyles.scrollContent}
        >
          <PrimaryButton 
            title="+ Book an appointment"
            onPress={handleBookAppointment}
          />

          <View style={[twStyles.row, twStyles["space-between"], twStyles["mt-40"], twStyles["mb-12"]]}>
            <H3Text>My Goals: </H3Text>
            <View style={twStyles.row}>
              <StatusFilter 
                title="Active" 
                active={activeFilter === 'active'} 
                onPress={() => handleFilterPress('active')}
                onLayout={(event) => handleFilterLayout('active', event)}
              />
              <StatusFilter 
                title="Completed" 
                active={activeFilter === 'completed'} 
                onPress={() => handleFilterPress('completed')}
                onLayout={(event) => handleFilterLayout('completed', event)}
              />
            </View>
          </View>

          {error ? (
            <ErrorCard 
              title="No Goals Available"
              subtitle={error}
              style={twStyles["mt-12"]}
            />
          ) : (
            <>
              {activeFilter === 'active' && (
                activeGoalSets.length > 0 ? (
                  activeGoalSets.map((goalSet, index) => (
                    <React.Fragment key={goalSet._id}>
                      <GoalCard 
                        {...transformGoalSet(goalSet)}
                        onGoalPress={handleGoalPress}
                      />
                      {index < activeGoalSets.length - 1 && <View style={{ height: 16 }} />}
                    </React.Fragment>
                  ))
                ) : (
                  <ErrorCard 
                    title="No Active Goals"
                    subtitle="You don't have any active goals at the moment."
                    icon={{
                      name: "list-outline",
                      size: 48,
                      color: "#FF6B6B"
                    }}
                    style={twStyles["mt-12"]}
                  />
                )
              )}

              {activeFilter === 'completed' && (
                completedGoalSets.length > 0 ? (
                  completedGoalSets.map((goalSet, index) => (
                    <React.Fragment key={goalSet._id}>
                      <GoalCard 
                        {...transformGoalSet(goalSet)}
                        onGoalPress={handleGoalPress}
                      />
                      {index < completedGoalSets.length - 1 && <View style={{ height: 16 }} />}
                    </React.Fragment>
                  ))
                ) : (
                  <ErrorCard 
                    title="No Completed Goals"
                    subtitle="You haven't completed any goals yet."
                    icon={{
                      name: "checkmark-circle-outline",
                      size: 48,
                      color: "#FF6B6B"
                    }}
                    style={twStyles["mt-12"]}
                  />
                )
              )}
            </>
          )}
          
          <HealthChart 
            data1={strengthData}
            data2={flexibilityData}
            labels={monthLabels}
            title="Knee Extension: Seated (90)"
            style={twStyles["mt-20"]}
          />
        </ScrollView>
      </View>
    </GradientLayout>
  );
};

export default HomeTab; 