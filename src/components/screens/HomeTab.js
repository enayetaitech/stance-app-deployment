import React from 'react';
import { StyleSheet, ScrollView, View, TouchableOpacity } from 'react-native';
import { GoalCard } from '../ui-molecules/GoalCard';
import GradientLayout from '../layouts/GradientLayout';
import HealthChart from '../ui-molecules/HealthChart';
import { H1Text, H2Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { Ionicons } from '@expo/vector-icons';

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

  const handleProfilePress = () => {
    navigation.navigate('Profile');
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
        <View style={styles.container}>
          <View style={styles.header}>
            <View>
              <H1Text style={styles.greeting}>Good Afternoon,</H1Text>
              <H1Text style={styles.userName}>Julius!</H1Text>
            </View>
            <View style={styles.headerIcons}>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="calendar" size={20} color="#1E2A47" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconButton}>
                <Ionicons name="notifications-outline" size={20} color="#1E2A47" />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.profileButton}
                onPress={handleProfilePress}
              >
                <Ionicons name="person" size={22} color="#1E2A47" />
              </TouchableOpacity>
            </View>
          </View>

          <PrimaryButton 
            title="Book an appointment" 
            style={styles.appointmentButton}
            onPress={handleBookAppointment}
          />

          <H2Text style={styles.goalsTitle}>My Goals</H2Text>
          
          <GoalCard 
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
            onGoalPress={handleGoalPress}
            onTabChange={handleTabChange}
          />
          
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
    marginBottom: 20,
  },
  greeting: {
    fontSize: 24,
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
  },
  goalsTitle: {
    marginBottom: 12,
    fontSize: 20,
    color: '#1E2A47',
  }
});

export default HomeTab; 