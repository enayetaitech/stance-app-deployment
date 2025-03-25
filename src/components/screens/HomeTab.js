import React, { useState, useRef } from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity, Image } from 'react-native';
import { GoalCard } from '../ui-molecules/GoalCard';
import GradientLayout from '../layouts/GradientLayout';
import HealthChart from '../ui-molecules/HealthChart';
import { H1Text, H2Text, H3Text, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { Ionicons } from '@expo/vector-icons';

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
  const filterScrollRef = useRef(null);
  const filterPositions = useRef({}).current;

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

  // Sample data for the health chart
  const strengthData = [110, 180, 140, 160, 200];
  const flexibilityData = [200, 140, 200, 170, 140];
  const monthLabels = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  // Active goal
  const activeGoal = {
    mainGoal: "Returning back to Yoga",
    dateRange: "4th Dec 2024 - 28th May 2025",
    subGoals: [
      { title: 'Increase Gluteal Strength', color: '#F5B041' },
      { title: 'Quads build up', color: '#52BE80' },
      { title: 'Upper flexibility', color: '#E67E22' }
    ],
    progressRings: [
      { progress: 85, color: '#F5B041' },
      { progress: 60, color: '#52BE80' },
      { progress: 75, color: '#E67E22' }
    ]
  };

  // Completed goals
  const completedGoals = [
    {
      mainGoal: "Lower Back Recovery",
      dateRange: "15th Sep 2023 - 15th Dec 2023",
      subGoals: [
        { title: 'Core Strength', color: '#3498DB' },
        { title: 'Posture Improvement', color: '#9B59B6' },
        { title: 'Pain Management', color: '#E74C3C' }
      ],
      progressRings: [
        { progress: 100, color: '#3498DB' },
        { progress: 100, color: '#9B59B6' },
        { progress: 100, color: '#E74C3C' }
      ]
    },
    {
      mainGoal: "Shoulder Rehabilitation",
      dateRange: "1st Jun 2023 - 1st Sep 2023",
      subGoals: [
        { title: 'Range of Motion', color: '#27AE60' },
        { title: 'Rotator Cuff Strength', color: '#F1C40F' },
        { title: 'Joint Stability', color: '#E67E22' }
      ],
      progressRings: [
        { progress: 100, color: '#27AE60' },
        { progress: 100, color: '#F1C40F' },
        { progress: 100, color: '#E67E22' }
      ]
    }
  ];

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
              <H2Text style={styles.greeting}>Good Afternoon,{'\n'}Julius!</H2Text>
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
                  source={{ uri: PROFILE_IMAGE }} 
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
          
          {activeFilter === 'active' && (
            <GoalCard 
              {...activeGoal}
              onGoalPress={handleGoalPress}
            />
          )}

          {activeFilter === 'completed' && completedGoals.map((goal, index) => (
            <React.Fragment key={goal.mainGoal}>
              <GoalCard 
                {...goal}
                onGoalPress={handleGoalPress}
              />
              {index < completedGoals.length - 1 && <View style={styles.goalCardSpacing} />}
            </React.Fragment>
          ))}
          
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
    fontFamily: 'Poppins-Regular',
    marginBottom: 0,
  },
  filterTextActive: {
    color: '#FFFFFF',
    fontFamily: 'Poppins-Medium',
    marginBottom: 0,
  }
});

export default HomeTab; 