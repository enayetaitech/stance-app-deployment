import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { H1Text, H2Text } from '../ui-atoms/Typography';
import { BackButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';

const ClinicalRecordsScreen = ({ navigation }) => {
  const handleBack = () => {
    navigation.goBack();
  };

  const visitSummaryDetails = [
    { title: 'Consultant', description: 'Dr. Sumesh Ashokan' },
    { title: 'Date', description: '28th Feb, 2025' },
    { 
      title: 'Observations', 
      description: 'The patient exhibits mild discomfort in the lower back, likely due to poor posture during prolonged sitting. Muscle tension is evident in the neck and shoulders.' 
    },
    { 
      title: 'Treatment plan', 
      description: 'Scheduled physiotherapy sessions twice a week for the next month.\n\nHome exercises to improve posture and strengthen the back muscles.' 
    }
  ];

  const clinicalFeedbackOptions = [
    {
      description: 'What information do you want to provide?',
      onPress: () => console.log('Provide information')
    },
    {
      description: 'Any further observations?',
      onPress: () => console.log('Add observations')
    }
  ];

  return (
    <GradientLayout>
      <View style={styles.container}>
        <View style={styles.header}>
          <BackButton onPress={handleBack} />
          <H1Text style={styles.headerTitle}>Clinical records</H1Text>
        </View>

        <ScrollView 
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>1st Visit summary</H2Text>
            <MultipleInfoCard 
              items={visitSummaryDetails}
            />
          </View>

          <View style={styles.section}>
            <H2Text style={styles.sectionTitle}>Clinical feedback</H2Text>
            <MultipleInfoCard 
              items={clinicalFeedbackOptions}
              touchable={true}
            />
          </View>
        </ScrollView>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  headerTitle: {
    marginLeft: 12,
    fontSize: 24,
    color: '#1E2A47',
    marginBottom: 0,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  }
});

export default ClinicalRecordsScreen; 