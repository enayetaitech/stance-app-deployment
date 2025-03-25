import React from 'react';
import { View, StyleSheet, ScrollView, Image } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton, BackButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';

// Sample exercise images from Unsplash
const EXERCISE_IMAGES = {
  'High Knees': 'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Glute bridges': 'https://images.unsplash.com/photo-1603287681836-b174ce5074c2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Step Ups': 'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Hip thrusts': 'https://images.unsplash.com/photo-1517637382994-f02da38c6728?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Donkey kicks': 'https://images.unsplash.com/photo-1517398823963-c2dc6fc3e837?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80'
};

const ExerciseImage = ({ name }) => (
  <Image 
    source={{ uri: EXERCISE_IMAGES[name] }} 
    style={styles.exerciseImage}
  />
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

  const formatExercises = (exercises, isPending = false) => {
    return exercises.map(exercise => ({
      title: exercise.name,
      description: `Reps: ${exercise.reps}`,
      leftElement: <ExerciseImage name={exercise.name} />,
      onPress: isPending ? () => console.log(`Selected exercise: ${exercise.name}`) : undefined
    }));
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
              <MultipleInfoCard 
                items={formatExercises(regimenData.completedExercises)}
              />
            </View>
          )}

          {regimenData.pendingExercises.length > 0 && (
            <View style={styles.section}>
              <SectionHeader 
                icon="time" 
                title="Pending exercises" 
              />
              <MultipleInfoCard 
                items={formatExercises(regimenData.pendingExercises, true)}
                touchable={true}
              />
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
  exerciseImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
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