import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { H2Text, H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { getUserProfile, getAllReports } from '../../utils/network';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ClinicalRecordsScreen = ({ navigation }) => {
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [firstAssessmentReport, setFirstAssessmentReport] = useState(null);
  const [hasRecords, setHasRecords] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        const patientId = data.user._id;
        const [profileResponse, reportsResponse] = await Promise.all([
          getUserProfile(patientId),
          getAllReports(patientId),
        ]);
        console.log('profileResponse', profileResponse?.user);
        console.log('reportsResponse', reportsResponse?.reports);
        setUserProfile(profileResponse?.user);

        const reports = reportsResponse?.reports || [];
        const firstAssessment = reports.find((r) => r.isFirstAssessment);
        setFirstAssessmentReport(firstAssessment || null);

        if (firstAssessment && firstAssessment.records) {
          const r = firstAssessment.records;
          const hasAny =
            !!(r.clinicalDetails && (r.clinicalDetails.chiefComplaints || r.clinicalDetails.clientHistory || r.clinicalDetails.duration || r.clinicalDetails.bodyChart)) ||
            !!(r.subjectiveAssessment && r.subjectiveAssessment.assessment) ||
            !!(r.objectiveAssessment && r.objectiveAssessment.tests && r.objectiveAssessment.tests.length > 0) ||
            !!(r.provisionalDiagnosis && r.provisionalDiagnosis.diagnosis) ||
            !!(r.subjectiveGoals && r.subjectiveGoals.length > 0) ||
            !!(r.objectiveGoals && r.objectiveGoals.length > 0) ||
            !!(r.recommendations && r.recommendations.length > 0) ||
            !!(r.plan && (r.plan.advice || (r.plan.plans && r.plan.plans.length > 0))) ||
            !!(r.document && r.document.length > 0) ||
            !!(r.rpe && r.rpe.value) ||
            !!r.doctorsNote;
          setHasRecords(hasAny);
        } else {
          setHasRecords(false);
        }
      }
    } catch (error) {
      console.log('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const appointment = firstAssessmentReport?.appointment || null;
  const consultantProfile =
    appointment?.consultant?.profileData ||
    userProfile?.profileData?.consultant?.profileData;
  const consultantTitle = consultantProfile
    ? [
        `${consultantProfile.firstName || ''} ${consultantProfile.lastName || ''}`.trim(),
        consultantProfile.specialization,
        consultantProfile.designation ? `(${consultantProfile.designation})` : null,
      ]
        .filter((v) => typeof v === 'string' && v.trim().length > 0)
        .join(' ')
    : null;

  const center = appointment?.center || userProfile?.profileData?.centers?.[0];
  const centerAddressLine = [
    center?.address?.street,
    center?.address?.city,
    center?.address?.state,
    center?.address?.zip,
  ]
    .filter((v) => typeof v === 'string' && v.trim().length > 0)
    .join(', ');

  const treatmentService = appointment?.treatment;
  const treatmentTitle =
    treatmentService?.name && treatmentService?.description
      ? `${treatmentService.name}: ${treatmentService.description}`
      : treatmentService?.name || 'Not assigned';

  const visitSummaryDetails = [
    {
      description: 'Consultant',
      title: consultantTitle || 'Not assigned',
    },
    {
      description: 'Center',
      title:
        center?.name && centerAddressLine
          ? `${center.name} - ${centerAddressLine}`
          : center?.name || 'Not assigned',
    },
    {
      description: 'Date',
      title: appointment?.event?.startTime
        ? new Date(appointment.event.startTime).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : 'Not assigned',
    },
    {
      description: 'Treatment plan',
      title: treatmentTitle,
    },
  ];

  const clinicalFeedbackOptions = [
    {
      description: 'What information do you want to provide?',
      title: 'Choose an option',
      onPress: () => console.log('Provide information'),
    },
    {
      description: 'Any further observations?',
      title: 'Tap here to provide input',
      onPress: () => console.log('Add observations'),
    },
  ];

  return (
    <GradientLayout>
      <ScreenHeader title="Clinical records" />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : !firstAssessmentReport ? (
          <View style={styles.loadingContainer}>
            <BodyText style={{ textAlign: 'center', color: colors.tertiary }}>
              No first assessment report found for this profile yet.
            </BodyText>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.section}>
              <H3Text style={styles.sectionTitle}>1st visit summary</H3Text>
              <MultipleInfoCard inverted={true} items={visitSummaryDetails} />
            </View>

            {hasRecords ? (
              <View style={styles.section}>
                <H3Text style={styles.sectionTitle}>Clinical feedback</H3Text>
                {firstAssessmentReport?.records?.clinicalDetails && (
                  <View style={styles.subSection}>
                    <SmallText style={styles.subSectionLabel}>Chief complaints</SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.clinicalDetails.chiefComplaints || 'No data yet'}
                    </BodyText>
                    <SmallText style={[styles.subSectionLabel, { marginTop: 8 }]}>
                      Clinical history
                    </SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.clinicalDetails.clientHistory || 'No data yet'}
                    </BodyText>
                    <SmallText style={[styles.subSectionLabel, { marginTop: 8 }]}>
                      Duration
                    </SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.clinicalDetails.duration || 'No data yet'}
                    </BodyText>
                  </View>
                )}

                {firstAssessmentReport?.records?.provisionalDiagnosis && (
                  <View style={styles.subSection}>
                    <SmallText style={styles.subSectionLabel}>Provisional diagnosis</SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.provisionalDiagnosis.diagnosis || 'No data yet'}
                    </BodyText>
                  </View>
                )}

                {firstAssessmentReport?.records?.plan && (
                  <View style={styles.subSection}>
                    <SmallText style={styles.subSectionLabel}>Treatment plan (advice)</SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.plan.advice || 'No data yet'}
                    </BodyText>
                  </View>
                )}

                {firstAssessmentReport?.records?.doctorsNote && (
                  <View style={styles.subSection}>
                    <SmallText style={styles.subSectionLabel}>Doctor&apos;s notes</SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.doctorsNote}
                    </BodyText>
                  </View>
                )}

                {!firstAssessmentReport.records.clinicalDetails &&
                  !firstAssessmentReport.records.provisionalDiagnosis &&
                  !firstAssessmentReport.records.plan &&
                  !firstAssessmentReport.records.doctorsNote && (
                    <BodyText style={{ color: colors.tertiary }}>
                      No detailed clinical records have been added yet.
                    </BodyText>
                  )}
              </View>
            ) : (
              <View style={styles.section}>
                <H3Text style={styles.sectionTitle}>Clinical feedback</H3Text>
                <BodyText style={{ color: colors.tertiary }}>
                  No detailed clinical records have been added yet.
                </BodyText>
              </View>
            )}
          </ScrollView>
        )}
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },
  section: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 20,
    color: colors.primary,
    marginBottom: 16,
  },
});

export default ClinicalRecordsScreen;
