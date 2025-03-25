import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import HealthRings from './HealthRings';
import { Ionicons } from '@expo/vector-icons';

/**
 * ClockIcon - Simple clock icon component
 */
const ClockIcon = () => (
  <Ionicons name="time-outline" size={14} color="#1E2A47" />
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
  mainGoal = 'Returning back to Yoga', 
  dateRange = '4th Dec 2024 - 28th May 2025', 
  subGoals = [],
  progressRings = [
    { progress: 85, color: '#F5B041' }, // Orange (inner)
    { progress: 60, color: '#52BE80' }, // Green (middle)
    { progress: 75, color: '#E67E22' }  // Dark Orange (outer)
  ],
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
              rings={progressRings}
            />
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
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
    marginVertical: 4,
  },
  dateText: {
    color: '#6B6B6B',
    marginLeft: 4,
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