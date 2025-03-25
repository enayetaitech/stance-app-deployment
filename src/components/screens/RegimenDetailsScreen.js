import React from 'react';
import { View, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton, BackButton } from '../ui-atoms/Buttons';
import DashedDivider from '../ui-atoms/Divider';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';

// Sample exercise images from Unsplash
const EXERCISE_IMAGES = {
  'High Knees': 'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Glute bridges': 'https://images.unsplash.com/photo-1603287681836-b174ce5074c2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Step Ups': 'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Hip thrusts': 'https://images.unsplash.com/photo-1517637382994-f02da38c6728?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Donkey kicks': 'https://images.unsplash.com/photo-1517398823963-c2dc6fc3e837?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80'
};

const ExerciseCard = ({ exercise, showChevron = false }) => (
  <View style={styles.exerciseCard}>
    <Image 
      source={{ uri: EXERCISE_IMAGES[exercise.name] }} 
      style={styles.exerciseImage}
    />
    <View style={styles.exerciseInfo}>
      <H2Text style={styles.exerciseName}>{exercise.name}</H2Text>
      <BodyText style={styles.exerciseReps}>Reps: {exercise.reps}</BodyText>
    </View>
    {showChevron && (
      <View style={styles.chevronContainer}>
        <Ionicons name="chevron-forward" size={24} color="#1E2A47" />
      </View>
    )}
  </View>
);

const SectionHeader = ({ icon, title }) => (
  <View style={styles.sectionHeader}>
    <Ionicons name={icon} size={24} color="#1E2A47" />
    <H2Text style={styles.sectionTitle}>{title}</H2Text>
  </View>
);

const RegimenDetailsScreen = ({ navigation, route }) => {
  // Sample data - in a real app, this would come from route.params
  const regimenData = {
    id: 1,
    title: 'Regimen 1',
    description: 'some details about Regimen 1 will come here to describe it and explain remedies.',
    completedExercises: [
      { name: 'High Knees', reps: 5 },
      { name: 'Glute bridges', reps: 5 }
    ],
    pendingExercises: [
      { name: 'Step Ups', reps: 20 },
      { name: 'Hip thrusts', reps: 6 },
      { name: 'Donkey kicks', reps: 15 }
    ]
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleProceedToExercise = () => {
    // Navigate to exercise screen
    console.log('Proceeding to exercise...');
  };

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <BackButton onPress={handleBack} />
            <H1Text style={styles.headerTitle}>{regimenData.title}</H1Text>
          </View>

          <BodyText style={styles.description}>
            {regimenData.description}
          </BodyText>

          {regimenData.completedExercises.length > 0 && (
            <View style={styles.section}>
              <SectionHeader 
                icon="checkmark-circle" 
                title="Completed exercises" 
              />
              <View style={styles.exerciseList}>
                {regimenData.completedExercises.map((exercise, index) => (
                  <React.Fragment key={exercise.name}>
                    <ExerciseCard exercise={exercise} />
                    {index < regimenData.completedExercises.length - 1 && (
                      <DashedDivider />
                    )}
                  </React.Fragment>
                ))}
              </View>
            </View>
          )}

          {regimenData.pendingExercises.length > 0 && (
            <View style={styles.section}>
              <SectionHeader 
                icon="time" 
                title="Pending exercises" 
              />
              <View style={styles.exerciseList}>
                {regimenData.pendingExercises.map((exercise, index) => (
                  <React.Fragment key={exercise.name}>
                    <ExerciseCard 
                      exercise={exercise} 
                      showChevron={true}
                    />
                    {index < regimenData.pendingExercises.length - 1 && (
                      <DashedDivider />
                    )}
                  </React.Fragment>
                ))}
              </View>
            </View>
          )}
        </ContentContainer>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton
          title="Proceed to Exercise"
          onPress={handleProceedToExercise}
          style={styles.proceedButton}
        />
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    marginLeft: 12,
    color: '#1E2A47',
    marginBottom: 0,
  },
  description: {
    color: '#6B6B6B',
    marginBottom: 32,
    fontSize: 16,
    lineHeight: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    marginLeft: 12,
    color: '#1E2A47',
    fontSize: 20,
    marginBottom: 0,
  },
  exerciseList: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  exerciseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  exerciseImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  exerciseInfo: {
    flex: 1,
    marginLeft: 16,
  },
  exerciseName: {
    fontSize: 16,
    marginBottom: 4,
    color: '#1E2A47',
  },
  exerciseReps: {
    color: '#6B6B6B',
    fontSize: 14,
    marginBottom: 0,
  },
  chevronContainer: {
    marginLeft: 16,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  proceedButton: {
    backgroundColor: '#1E2A47',
  },
});

export default RegimenDetailsScreen; 