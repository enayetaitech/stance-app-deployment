import React from 'react';
import { View, StyleSheet, ScrollView, Image } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H2Text, BodyText, H3Text } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { EXERCISE_IMAGES } from '../../utils/constants';
import { colors } from '../../theme/colors';
const ExerciseImage = ({ name }) => (
  <Image 
    source={{ uri: EXERCISE_IMAGES[name] }} 
    style={styles.exerciseImage}
  />
);

const SectionHeader = ({ icon, title }) => (
  <View style={styles.sectionHeader}>
    <Ionicons name={icon} size={24} color={colors.primary} />
    <H3Text style={styles.sectionTitle}>{title}</H3Text>
  </View>
);

const RegimenDetailsScreen = ({ navigation, route }) => {
  const { regimenId, regimen } = route.params || {};
  
  // Use passed regimen data or fallback to sample data
  const regimenData = regimen || {
    id: regimenId || 1,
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

  const handleProceedToExercise = () => {
    if (!regimenData?.pendingExercises?.length) {
      console.warn('No pending exercises available');
      return;
    }
    // Navigate to exercise screen with regimen data
    console.log('Proceeding to exercise...', regimenData.id);
    // navigation.navigate('ExerciseScreen', { regimenId: regimenData.id });
  };

  const handleExercisePress = (exercise) => {
    if (!exercise?.name) {
      console.warn('Invalid exercise data:', exercise);
      return;
    }
    console.log(`Selected exercise: ${exercise.name}`);
    // Handle exercise selection logic here
  };

  const formatExercises = (exercises, isPending = false) => {
    if (!Array.isArray(exercises)) return [];
    
    return exercises.map((exercise, index) => ({
      title: exercise.name || 'Unknown Exercise',
      description: `Reps: ${exercise.reps || 0}`,
      leftElement: <ExerciseImage name={exercise.name} />,
      onPress: isPending ? () => handleExercisePress(exercise) : undefined,
      key: `${exercise.name}-${index}`
    }));
  };

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ScreenHeader title={regimenData.title} />
        <ContentContainer style={styles.container}>
          <BodyText style={styles.description}>
            {regimenData.description}
          </BodyText>

          {regimenData.completedExercises?.length > 0 && (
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

          {regimenData.pendingExercises?.length > 0 && (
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
  description: {
    color: colors.tertiary,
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
    color: colors.primary,
    fontSize: 20,
    marginBottom: 0,
  },
  exerciseImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: colors.active,
  },
  footer: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.borderGradient.start,
  },
  proceedButton: {
    backgroundColor: colors.primary,
  },
});

export default RegimenDetailsScreen; 