import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { H1Text, H2Text, BodyText, SmallText } from './Typography';
import { PrimaryButton } from './Buttons';
import HealthRings from './HealthRings';

/**
 * ClockIcon - Simple clock icon component
 */
const ClockIcon = () => (
  <View style={styles.clockIcon} />
);

/**
 * GoalItem - Individual goal item with colored dot
 */
const GoalItem = ({ title, color }) => {
  return (
    <View style={styles.goalItem}>
      <View style={[styles.goalDot, { backgroundColor: color }]} />
      <BodyText style={styles.goalItemText}>{title}</BodyText>
    </View>
  );
};

/**
 * GoalCard - Card component that displays user goals
 */
export const GoalCard = ({ 
  userName = 'Julius', 
  mainGoal = 'Returning back to Yoga', 
  dateRange = '4th Dec 2024 - 28th May 2025', 
  subGoals = [],
  progressRings = [
    { progress: 85, color: '#F5B041' }, // Orange (inner)
    { progress: 60, color: '#52BE80' }, // Green (middle)
    { progress: 75, color: '#E67E22' }  // Dark Orange (outer)
  ],
  onBookAppointment,
  onGoalPress,
  onTabChange
}) => {
  // Default subgoals if none provided
  const defaultSubGoals = [
    { title: 'Increase Gluteal Strength', color: '#F5B041' },
    { title: 'Quads build up', color: '#52BE80' },
    { title: 'Upper flexibility', color: '#E67E22' }
  ];

  const goalsToShow = subGoals.length > 0 ? subGoals : defaultSubGoals;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <H1Text style={styles.greeting}>Good Afternoon,</H1Text>
          <H1Text style={styles.userName}>{userName}!</H1Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <View style={styles.calendarIcon} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <View style={styles.notificationIcon} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.profileButton}>
            <View style={styles.profileIcon} />
          </TouchableOpacity>
        </View>
      </View>

      <PrimaryButton 
        title="Book an appointment" 
        style={styles.appointmentButton}
        onPress={onBookAppointment}
      />

      <H2Text style={styles.goalsTitle}>My Goals</H2Text>
      
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={styles.activeTab}
          onPress={() => onTabChange && onTabChange('active')}
        >
          <Text style={styles.activeTabText}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.inactiveTab}
          onPress={() => onTabChange && onTabChange('completed')}
        >
          <Text style={styles.inactiveTabText}>Completed</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={styles.goalCard}
        onPress={() => onGoalPress && onGoalPress(mainGoal)}
      >
        <View style={styles.goalCardContent}>
          <View style={styles.goalInfo}>
            <H2Text style={styles.goalTitle}>{mainGoal}</H2Text>
            <View style={styles.dateContainer}>
              <ClockIcon />
              <SmallText style={styles.dateText}>{dateRange}</SmallText>
            </View>
            
            {goalsToShow.map((goal, index) => (
              <GoalItem 
                key={index}
                title={goal.title}
                color={goal.color}
              />
            ))}
          </View>
          
          <View style={styles.progressContainer}>
            <HealthRings 
              size={65} 
              strokeWidth={8}
              rings={[
                { progress: 85, color: '#F5B041' }, // Orange (inner)
                { progress: 60, color: '#52BE80' }, // Green (middle)
                { progress: 75, color: '#E67E22' }  // Dark Orange (outer)
              ]}
            />
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    width: '100%',
    paddingHorizontal: 20,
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
  calendarIcon: {
    width: 20,
    height: 20,
    borderWidth: 1,
    borderColor: '#1E2A47',
    borderRadius: 2,
  },
  notificationIcon: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: '#1E2A47',
    borderRadius: 9,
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
  profileIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#D3D3D3',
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
  },
  tabContainer: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  activeTab: {
    backgroundColor: '#1E2A47',
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 20,
    marginRight: 8,
  },
  activeTabText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  inactiveTab: {
    backgroundColor: 'transparent',
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 20,
  },
  inactiveTabText: {
    color: '#6B6B6B',
    fontSize: 16,
  },
  goalCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  goalCardContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 18,
    marginBottom: 4,
    color: '#1E2A47',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  clockIcon: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: '#6B6B6B',
    marginRight: 4,
  },
  dateText: {
    color: '#6B6B6B',
    fontSize: 14,
  },
  goalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  goalDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  goalItemText: {
    fontSize: 15,
    marginBottom: 0,
    color: '#4A4A4A',
  },
  progressContainer: {
    width: 90,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  }
}); 