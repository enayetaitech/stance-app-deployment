import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Image, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoalCard } from '../ui-molecules/GoalCard';
import GradientLayout from '../layouts/GradientLayout';
import HealthChart from '../ui-molecules/HealthChart';
import { H1Text, H2Text, H3Text, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { Ionicons } from '@expo/vector-icons';
import { getGoalSets } from '../../utils/network';
import { fonts } from '../../theme/fonts';
const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

/**
 * StatusFilter - Filter button component
 */
const StatusFilter = ({ title, active, onPress, onLayout }) => (
  <TouchableOpacity 
    style={[styles.filterButton, active && styles.filterButtonActive]} 
    onPress={onPress}
    onLayout={onLayout}
  >
    <BodyText style={[styles.filterText, active && styles.filterTextActive]}>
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
        <View style={styles.loadingContainer}>
          <BodyText>Loading...</BodyText>
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <H2Text style={styles.greeting}>Good Afternoon,{'\n'}{userData?.user?.profileData?.firstName || 'User'}!</H2Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="calendar-clear-outline" size={20} color="#1E2A47" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="notifications-outline" size={20} color="#1E2A47" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.profileButton}
                onPress={handleProfilePress}
              >
                <Image 
                  source={{ uri: userData?.user?.profileData?.profilePicture || PROFILE_IMAGE }} 
                  style={styles.profileImage}
                />
              </TouchableOpacity>
            </View>
          </View>

          <PrimaryButton 
            title="+ Book an appointment" 
            style={styles.appointmentButton}
            onPress={handleBookAppointment}
          />

          <H3Text>My Goals</H3Text>

          {error ? (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={24} color="#FF6B6B" />
              <BodyText style={styles.errorText}>{error}</BodyText>
            </View>
          ) : (
            <>
              <View style={styles.filterWrapper}>
                <ScrollView 
                  ref={filterScrollRef}
                  horizontal 
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterContainer}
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
                  {index < completedGoalSets.length - 1 && <View style={styles.goalCardSpacing} />}
                </React.Fragment>
              ))}
            </>
          )}
          
          <HealthChart 
            data1={strengthData}
            data2={flexibilityData}
            labels={monthLabels}
            title="Progress Over Time"
          />
        </View>
      </ScrollView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingTop: 10,
    paddingBottom: 20,
  },
  container: {
    padding: 20,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 20,
    fontWeight: 'regular',
    color: '#1E2A47',
    marginBottom: 0,
  },
  userName: {
    fontSize: 24,
    color: '#1E2A47',
    marginBottom: 0,
  },
  headerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    overflow: 'hidden',
  },
  appointmentButton: {
    backgroundColor: '#1E2A47',
    marginBottom: 24,
    borderRadius: 8,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  goalCardSpacing: {
    height: 16,
  },
  filterWrapper: {
    marginBottom: 12,
    paddingVertical: 8,
  },
  filterContainer: {
    paddingHorizontal: 0,
    gap: 12,
    flexDirection: 'row',
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
  filterButtonActive: {
    backgroundColor: '#2F2F32',
  },
  filterText: {
    color: '#6B6B6B',
    fontFamily: fonts.dmSans,
    fontWeight: '400',
    marginBottom: 0,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontFamily: fonts.dmSans,
    fontWeight: '500',
    marginBottom: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5F5',
    padding: 16,
    borderRadius: 8,
    marginVertical: 12,
  },
  errorText: {
    color: '#FF6B6B',
    marginLeft: 8,
    flex: 1,
    fontFamily: fonts.dmSans,
    fontWeight: '400',
  },
});

export default HomeTab; 