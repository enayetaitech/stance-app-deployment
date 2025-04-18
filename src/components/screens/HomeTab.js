import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity, Image, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoalCard } from '../ui-molecules/GoalCard';
import GradientLayout from '../layouts/GradientLayout';
import HealthChart from '../ui-molecules/HealthChart';
import { H1Text, H2Text, H3Text, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { Card } from '../ui-atoms/Card';
import { Ionicons } from '@expo/vector-icons';
import { getGoalSets } from '../../utils/network';
import { twStyles } from '../../theme/utils';

const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

/**
 * StatusFilter - Filter button component
 */
const StatusFilter = ({ title, active, onPress, onLayout }) => (
  <TouchableOpacity 
    style={[
      twStyles["p-12"],
      { 
        borderRadius: 10,
        backgroundColor: active ? '#2F2F32' : '#FFFFFF',
      }
    ]} 
    onPress={onPress}
    onLayout={onLayout}
  >
    <BodyText style={{ 
      color: active ? '#FFFFFF' : '#6B6B6B',
      fontFamily: 'DMSans',
      fontWeight: active ? '500' : '400',
      marginBottom: 0,
    }}>
      {title}
    </BodyText>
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
      console.log('Goal Sets Response:', response);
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
  const activeGoalSet = goalSets.find(set => set.isActive);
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
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={twStyles.scrollContent}
      >
        <View style={twStyles.container}>
          <View style={[twStyles.row, twStyles["space-between"], twStyles["mb-20"]]}>
            <View>
              <H1Text style={{ fontSize: 20 }}>Good Afternoon,{'\n'}{userData?.user?.profileData?.firstName || 'User'}!</H1Text>
            </View>
            <View style={twStyles.row}>
              <TouchableOpacity style={[
                twStyles.center,
                {
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: 'white',
                  marginLeft: 8,
                  borderWidth: 1,
                  borderColor: '#E0E0E0',
                }
              ]}>
                <Ionicons name="calendar-clear-outline" size={20} color="#1E2A47" />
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
                  }
                ]}
                onPress={handleProfilePress}
              >
                <Image 
                  source={{ uri: userData?.user?.profileData?.profilePicture || PROFILE_IMAGE }} 
                  style={{ width: 40, height: 40, borderRadius: 20 }}
                />
              </TouchableOpacity>
            </View>
          </View>

          <PrimaryButton 
            title="+ Book an appointment"
            onPress={handleBookAppointment}
          />

          <H3Text style={twStyles["mt-40"]}>My Goals: </H3Text>

          {error ? (
            <Card style={twStyles["mt-12"]}>
              <View style={[twStyles["mb-16"]]}>
                <Ionicons name="alert-circle-outline" size={48} color="#FF6B6B" />
              </View>
              <H3Text style={[twStyles.center, twStyles["mb-8"]]}>No Goals Available</H3Text>
              <BodyText style={[twStyles.center, { color: '#6B6B6B', fontSize: 14 }]}>
                {error}
              </BodyText>
            </Card>
          ) : (
            <>
              <View style={[twStyles["mb-12"], twStyles["py-8"]]}>
                <ScrollView 
                  ref={filterScrollRef}
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={[twStyles.row, { gap: 12 }]}
                >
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
                </ScrollView>
              </View>
              
              {activeFilter === 'active' && activeGoalSet && (
                <GoalCard 
                  {...transformGoalSet(activeGoalSet)}
                  onGoalPress={handleGoalPress}
                />
              )}

              {activeFilter === 'completed' && completedGoalSets.map((goalSet, index) => (
                <React.Fragment key={goalSet._id}>
                  <GoalCard 
                    {...transformGoalSet(goalSet)}
                    onGoalPress={handleGoalPress}
                  />
                  {index < completedGoalSets.length - 1 && <View style={{ height: 16 }} />}
                </React.Fragment>
              ))}
            </>
          )}
          
          <HealthChart 
            data1={strengthData}
            data2={flexibilityData}
            labels={monthLabels}
            title="Knee Extension: Seated (90)"
            style={twStyles["mt-20"]}
          />
        </View>
      </ScrollView>
    </GradientLayout>
  );
};

export default HomeTab; 