import React, { useState, useRef } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';

// Sample profile image from Unsplash
const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

// Sample data
const REGIMEN_DATA = {
  inProgress: [
    {
      id: 1,
      title: 'Regimen 1',
      duration: '28m',
      progress: '3 of 5',
      exercises: [
        { name: 'High Knees', completed: false },
        { name: 'Glute bridges', completed: false },
        { name: 'Step Ups', completed: true },
        { name: 'Donkey Kicks', completed: true },
        { name: 'Clamshells', completed: true }
      ]
    }
  ],
  completed: [
    {
      id: 2,
      title: 'Regimen 2',
      duration: '65m',
      progress: '6 of 6',
      exercises: [
        { name: 'High Knees', completed: true },
        { name: 'Glute bridges', completed: true },
        { name: 'Step Ups', completed: true },
        { name: 'Donkey Kicks', completed: true },
        { name: 'Clamshells', completed: true }
      ]
    }
  ],
  notStarted: [
    {
      id: 3,
      title: 'Regimen 3',
      duration: '45m',
      progress: '0 of 4',
      exercises: [
        { name: 'High Knees', completed: false },
        { name: 'Glute bridges', completed: false },
        { name: 'Step Ups', completed: false },
        { name: 'Donkey Kicks', completed: false },
        { name: 'Clamshells', completed: false }
      ]
    },
    {
      id: 4,
      title: 'Regimen 4',
      duration: '28m',
      progress: '0 of 5',
      exercises: [
        { name: 'High Knees', completed: false },
        { name: 'Glute bridges', completed: false },
        { name: 'Step Ups', completed: false },
        { name: 'Donkey Kicks', completed: false },
        { name: 'Clamshells', completed: false }
      ]
    }
  ]
};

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

const ExerciseItem = ({ name, completed }) => (
  <View style={styles.exerciseItem}>
    <View style={[styles.exerciseDot, completed && styles.exerciseDotCompleted]} />
    <BodyText style={[styles.exerciseName, !completed && styles.exerciseNamePending]}>
      {name}
    </BodyText>
  </View>
);

const RegimenCard = ({ regimen, onPress }) => (
  <TouchableOpacity 
    style={styles.regimenCard}
    onPress={onPress}
  >
    <View style={styles.regimenHeader}>
      <View>
        <H2Text style={styles.regimenTitle}>{regimen.title}</H2Text>
        <View style={styles.durationContainer}>
          <BodyText style={styles.durationText}>{regimen.duration}</BodyText>
        </View>
      </View>
      <BodyText style={styles.progressText}>{regimen.progress}</BodyText>
    </View>
    <View style={styles.exerciseList}>
      {regimen.exercises.map((exercise, index) => (
        <ExerciseItem 
          key={`${regimen.id}-${index}`}
          name={exercise.name} 
          completed={exercise.completed} 
        />
      ))}
    </View>
  </TouchableOpacity>
);

const RegimenTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState('all');
  const filterScrollRef = useRef(null);
  const filterPositions = useRef({}).current;

  const handleFilterPress = (filter) => {
    setActiveFilter(filter);
    // Scroll to the position of the selected filter
    if (filterScrollRef.current && filterPositions[filter]) {
      filterScrollRef.current.scrollTo({
        x: filterPositions[filter],
        animated: true
      });
    }
  };

  const handleFilterLayout = (filter, event) => {
    // Store the x position of each filter button
    filterPositions[filter] = event.nativeEvent.layout.x;
  };

  const handleRegimenPress = (regimen) => {
    navigation.navigate('RegimenDetails', { regimenId: regimen.id });
  };

  const renderRegimenSection = (title, regimens) => {
    if (!regimens || regimens.length === 0) return null;
    return (
      <View style={styles.section}>
        <H2Text style={styles.sectionTitle}>{title}</H2Text>
        {regimens.map(regimen => (
          <RegimenCard 
            key={regimen.id} 
            regimen={regimen}
            onPress={() => handleRegimenPress(regimen)}
          />
        ))}
      </View>
    );
  };

  const getFilteredRegimens = () => {
    switch (activeFilter) {
      case 'notStarted':
        return { notStarted: REGIMEN_DATA.notStarted };
      case 'completed':
        return { completed: REGIMEN_DATA.completed };
      case 'inProgress':
        return { inProgress: REGIMEN_DATA.inProgress };
      default:
        return REGIMEN_DATA;
    }
  };

  return (
    <GradientLayout>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <ContentContainer style={styles.container}>
          <View style={styles.header}>
            <H1Text style={styles.headerTitle}>Your Regimen list</H1Text>
            <Image 
              source={{ uri: PROFILE_IMAGE }} 
              style={styles.profileImage}
            />
          </View>
        </ContentContainer>

        <View style={styles.filterWrapper}>
          <ScrollView 
            ref={filterScrollRef}
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterContainer}
          >
            <StatusFilter 
              title="All" 
              active={activeFilter === 'all'} 
              onPress={() => handleFilterPress('all')}
              onLayout={(event) => handleFilterLayout('all', event)}
            />
            <StatusFilter 
              title="Not Started" 
              active={activeFilter === 'notStarted'} 
              onPress={() => handleFilterPress('notStarted')}
              onLayout={(event) => handleFilterLayout('notStarted', event)}
            />
            <StatusFilter 
              title="Completed" 
              active={activeFilter === 'completed'} 
              onPress={() => handleFilterPress('completed')}
              onLayout={(event) => handleFilterLayout('completed', event)}
            />
            <StatusFilter 
              title="In-Progress" 
              active={activeFilter === 'inProgress'} 
              onPress={() => handleFilterPress('inProgress')}
              onLayout={(event) => handleFilterLayout('inProgress', event)}
            />
          </ScrollView>
        </View>

        <ContentContainer style={styles.contentContainer}>
          {renderRegimenSection('In-Progress', getFilteredRegimens().inProgress)}
          {renderRegimenSection('Completed', getFilteredRegimens().completed)}
          {renderRegimenSection('Not Started', getFilteredRegimens().notStarted)}
        </ContentContainer>
      </ScrollView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 0,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 0,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    color: '#1E2A47',
    marginBottom: 0,
  },
  profileImage: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  filterWrapper: {
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    paddingVertical: 8,
  },
  filterContainer: {
    paddingHorizontal: 20,
    gap: 12,
    flexDirection: 'row',
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 24,
    backgroundColor: '#F5F5F5',
  },
  filterButtonActive: {
    backgroundColor: '#1E2A47',
  },
  filterText: {
    color: '#6B6B6B',
    marginBottom: 0,
    fontSize: 16,
  },
  filterTextActive: {
    color: '#FFFFFF',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 24,
    color: '#1E2A47',
    marginBottom: 16,
  },
  regimenCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  regimenHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  regimenTitle: {
    fontSize: 18,
    color: '#1E2A47',
    marginBottom: 4,
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  durationText: {
    color: '#6B6B6B',
    fontSize: 14,
    marginBottom: 0,
  },
  progressText: {
    color: '#1E2A47',
    fontWeight: '600',
    marginBottom: 0,
  },
  exerciseList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  exerciseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E0E0E0',
    marginRight: 8,
  },
  exerciseDotCompleted: {
    backgroundColor: '#1E2A47',
  },
  exerciseName: {
    color: '#1E2A47',
    fontSize: 14,
    marginBottom: 0,
  },
  exerciseNamePending: {
    color: '#6B6B6B',
  },
});

export default RegimenTab; 