import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { GoalCard } from '../ui-atoms/GoalCard';
import GradientLayout from '../layouts/GradientLayout';
import HealthChart from '../ui-atoms/HealthChart';

const HomeTab = ({ navigation }) => {
  const handleBookAppointment = () => {
    // Navigate to the BookAppointmentScreen
    navigation.navigate('BookAppointment');
  };

  const handleGoalPress = (goalTitle) => {
    // Handle goal press
    console.log('Goal pressed:', goalTitle);
  };

  const handleTabChange = (tabName) => {
    // Handle tab change
    console.log('Tab changed to:', tabName);
  };

  // Sample data for the health chart
  const strengthData = [110, 180, 140, 160, 200];
  const flexibilityData = [200, 140, 200, 170, 140];
  const monthLabels = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar'];

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollViewContent}
      >
        <GoalCard 
          userName="Julius"
          mainGoal="Returning back to Yoga"
          dateRange="4th Dec 2024 - 28th May 2025"
          subGoals={[
            { title: 'Increase Gluteal Strength', color: '#F5B041' },
            { title: 'Quads build up', color: '#52BE80' },
            { title: 'Upper flexibility', color: '#E67E22' }
          ]}
          progressRings={[
            { progress: 85, color: '#F5B041' }, // Orange (inner)
            { progress: 60, color: '#52BE80' }, // Green (middle)
            { progress: 75, color: '#E67E22' }  // Dark Orange (outer)
          ]}
          onBookAppointment={handleBookAppointment}
          onGoalPress={handleGoalPress}
          onTabChange={handleTabChange}
        />
        
        <HealthChart 
          data1={strengthData}
          data2={flexibilityData}
          labels={monthLabels}
          title="Progress Over Time"
        />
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
  }
});

export default HomeTab; 