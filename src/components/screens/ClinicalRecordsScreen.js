import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ContentContainer } from '../ui-atoms/Card';
import { H1Text, H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { BackButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import DashedDivider from '../ui-atoms/Divider';

const VisitSummary = ({ consultant, date, observations, treatmentPlan }) => (
  <ContentContainer style={styles.visitCard}>
    
    <View style={styles.detailRow}>
      <BodyText style={styles.label}>Consultant</BodyText>
      <BodyText style={styles.value}>{consultant}</BodyText>
    </View>
    <DashedDivider />
    
    <View style={styles.detailRow}>
      <BodyText style={styles.label}>Date</BodyText>
      <BodyText style={styles.value}>{date}</BodyText>
    </View>
    <DashedDivider />
    
    <View style={styles.detailRow}>
      <BodyText style={styles.label}>Observations</BodyText>
      <BodyText style={styles.value}>{observations}</BodyText>
    </View>
    <DashedDivider />
    
    <View style={styles.detailRow}>
      <BodyText style={styles.label}>Treatment plan</BodyText>
      <BodyText style={styles.value}>{treatmentPlan}</BodyText>
    </View>
  </ContentContainer>
);

const FeedbackOption = ({ title, onPress }) => (
  <TouchableOpacity style={styles.feedbackOption} onPress={onPress}>
    <View style={styles.optionContent}>
      <BodyText style={styles.optionTitle}>{title}</BodyText>
    </View>
    <Ionicons name="chevron-forward" size={20} color="#1E2A47" />
  </TouchableOpacity>
);

const ClinicalRecordsScreen = ({ navigation }) => {
  const handleBack = () => {
    navigation.goBack();
  };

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
          <H2Text style={styles.sectionTitle}>1st Visit summary</H2Text>
          <VisitSummary
            consultant="Dr. Sumesh Ashokan"
            date="28th Feb, 2025"
            observations="The patient exhibits mild discomfort in the lower back, likely due to poor posture during prolonged sitting. Muscle tension is evident in the neck and shoulders."
            treatmentPlan="Scheduled physiotherapy sessions twice a week for the next month.\n\nHome exercises to improve posture and strengthen the back muscles."
          />

          <H2Text style={styles.sectionTitle}>Clinical feedback</H2Text>
          <View style={styles.section}>
            <ContentContainer style={styles.optionsContainer}>
              <FeedbackOption
                title="What information do you want to provide?"
                onPress={() => console.log('Provide information')}
              />
              <DashedDivider />
              <FeedbackOption
                title="Any further observations?"
                onPress={() => console.log('Add observations')}
              />
            </ContentContainer>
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
  visitCard: {
    marginHorizontal: 20,
    marginBottom: 32,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
    width: undefined,
    alignSelf: 'stretch',
  },
  summaryTitle: {
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  },
  detailRow: {
    marginVertical: 12,
  },
  label: {
    fontSize: 14,
    color: '#6B6B6B',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    color: '#1E2A47',
    lineHeight: 24,
    flexWrap: 'wrap',
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  sectionTitle: {
    marginHorizontal: 20,
    fontSize: 20,
    color: '#1E2A47',
    marginBottom: 16,
  },
  optionsContainer: {
    padding: 0,
    overflow: 'hidden',
  },
  feedbackOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    color: '#1E2A47',
    marginBottom: 0,
    flexShrink: 1,
  },
});

export default ClinicalRecordsScreen; 