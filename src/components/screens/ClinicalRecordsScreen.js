import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, ActivityIndicator, Image } from 'react-native';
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

        // Prefer reports explicitly marked as first assessment; if multiple exist,
        // pick the earliest one by appointment date. If none are marked, fall back
        // to the earliest report that actually has clinical/assessment data.
        const firstAssessmentCandidates = reports.filter((r) => r.isFirstAssessment);

        const getReportTimeMs = (report) => {
          const raw =
            report?.appointment?.event?.startTime ||
            report?.appointment?.createdAt ||
            report?.createdAt;

          const ms = raw ? new Date(raw).getTime() : Number.POSITIVE_INFINITY;
          return Number.isFinite(ms) ? ms : Number.POSITIVE_INFINITY;
        };

        const hasAnyClinicalRecords = (report) => {
          const r = report?.records;
          if (!r) return false;

          return (
            !!(r.clinicalDetails &&
              (r.clinicalDetails.chiefComplaints ||
                r.clinicalDetails.clientHistory ||
                r.clinicalDetails.duration ||
                r.clinicalDetails.bodyChart)) ||
            !!(r.subjectiveAssessment && r.subjectiveAssessment.assessment) ||
            !!(r.objectiveAssessment && r.objectiveAssessment.tests && r.objectiveAssessment.tests.length > 0) ||
            !!(r.provisionalDiagnosis && r.provisionalDiagnosis.diagnosis) ||
            !!(r.subjectiveGoals && r.subjectiveGoals.length > 0) ||
            !!(r.objectiveGoals && r.objectiveGoals.length > 0) ||
            !!(r.recommendations && r.recommendations.length > 0) ||
            !!(r.plan && (r.plan.advice || (r.plan.plans && r.plan.plans.length > 0))) ||
            !!(r.document && r.document.length > 0) ||
            !!(r.rpe && r.rpe.value) ||
            !!r.doctorsNote
          );
        };

        const pickEarliest = (list) =>
          [...list].sort((a, b) => getReportTimeMs(a) - getReportTimeMs(b))[0] || null;

        let firstAssessment = null;

        if (firstAssessmentCandidates.length > 0) {
          firstAssessment = pickEarliest(firstAssessmentCandidates);
        } else {
          const reportsWithRecords = reports.filter(hasAnyClinicalRecords);
          if (reportsWithRecords.length > 0) {
            firstAssessment = pickEarliest(reportsWithRecords);
          } else if (reports.length > 0) {
            // As a last resort, still show the earliest report (even if empty)
            firstAssessment = pickEarliest(reports);
          }
        }

        setFirstAssessmentReport(firstAssessment || null);
        setHasRecords(firstAssessment ? hasAnyClinicalRecords(firstAssessment) : false);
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
                {firstAssessmentReport?.records?.clinicalDetails && (
                  <View style={styles.subSection}>
                    <H3Text style={styles.groupTitle}>Clinical details</H3Text>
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
                    {firstAssessmentReport.records.clinicalDetails.bodyChart && (
                      <View style={{ marginTop: 12 }}>
                        <SmallText style={styles.subSectionLabel}>Body chart</SmallText>
                        <Image
                          source={{ uri: firstAssessmentReport.records.clinicalDetails.bodyChart }}
                          style={styles.bodyChartImage}
                          resizeMode="contain"
                        />
                      </View>
                    )}
                  </View>
                )}

                {firstAssessmentReport?.records?.subjectiveAssessment?.assessment && (
                  <View style={styles.subSection}>
                    <H3Text style={styles.groupTitle}>Subjective assessment</H3Text>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.subjectiveAssessment.assessment}
                    </BodyText>
                  </View>
                )}

                {firstAssessmentReport?.records?.objectiveAssessment?.tests &&
                  firstAssessmentReport.records.objectiveAssessment.tests.length > 0 && (
                    <View style={styles.subSection}>
                      <H3Text style={styles.groupTitle}>Objective assessment</H3Text>
                      {firstAssessmentReport.records.objectiveAssessment.tests.map((test, index) => (
                        <View key={index} style={{ marginBottom: 12 }}>
                          <SmallText style={styles.subSectionLabel}>Test name</SmallText>
                          <BodyText style={styles.subSectionValue}>
                            {test.testName || 'No data yet'}
                          </BodyText>

                          <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                            Value
                          </SmallText>
                          <BodyText style={styles.subSectionValue}>
                            {test.value != null
                              ? `${test.value} ${test.unitName || ''}`.trim()
                              : 'No data yet'}
                          </BodyText>

                          <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                            Left
                          </SmallText>
                          <BodyText style={styles.subSectionValue}>
                            {test.left || 'No data yet'}
                          </BodyText>

                          <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                            Right
                          </SmallText>
                          <BodyText style={styles.subSectionValue}>
                            {test.right || 'No data yet'}
                          </BodyText>

                          <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                            Comments
                          </SmallText>
                          <BodyText style={styles.subSectionValue}>
                            {test.comments || 'No data yet'}
                          </BodyText>
                        </View>
                      ))}
                    </View>
                  )}

                {firstAssessmentReport?.records?.provisionalDiagnosis && (
                  <View style={styles.subSection}>
                    <H3Text style={styles.groupTitle}>Provisional diagnosis</H3Text>
                    <SmallText style={styles.subSectionLabel}>Diagnosis</SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.provisionalDiagnosis.diagnosis || 'No data yet'}
                    </BodyText>
                  </View>
                )}

                {firstAssessmentReport?.records?.subjectiveGoals &&
                  firstAssessmentReport.records.subjectiveGoals.length > 0 && (
                    <View style={styles.subSection}>
                      <H3Text style={styles.groupTitle}>Subjective goals</H3Text>
                      {firstAssessmentReport.records.subjectiveGoals.map((goal, index) => (
                        <BodyText key={index} style={styles.subSectionValue}>
                          {goal.goal || 'Goal'}
                          {goal.targetDate
                            ? ` (target: ${new Date(goal.targetDate).toLocaleDateString()})`
                            : ''}
                        </BodyText>
                      ))}
                    </View>
                  )}

                {firstAssessmentReport?.records?.objectiveGoals &&
                  firstAssessmentReport.records.objectiveGoals.length > 0 && (
                    <View style={styles.subSection}>
                      <H3Text style={styles.groupTitle}>Objective goals</H3Text>
                      {firstAssessmentReport.records.objectiveGoals.map((goal, index) => (
                        <View key={index} style={{ marginBottom: 12 }}>
                          {goal.goalName && (
                            <>
                              <SmallText style={styles.subSectionLabel}>Goal name</SmallText>
                              <BodyText style={styles.subSectionValue}>{goal.goalName}</BodyText>
                            </>
                          )}
                          {goal.goalCategory && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Goal category
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>
                                {goal.goalCategory}
                              </BodyText>
                            </>
                          )}
                          {goal.unitName && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Unit
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>{goal.unitName}</BodyText>
                            </>
                          )}
                          {typeof goal.value === 'number' && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Value
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>{goal.value}</BodyText>
                            </>
                          )}
                          {goal.targetDate && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Target date
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>
                                {new Date(goal.targetDate).toLocaleDateString()}
                              </BodyText>
                            </>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                {firstAssessmentReport?.records?.recommendations &&
                  firstAssessmentReport.records.recommendations.length > 0 && (
                    <View style={styles.subSection}>
                      <H3Text style={styles.groupTitle}>Recommendations</H3Text>
                      {firstAssessmentReport.records.recommendations.map((rec, index) => (
                        <View key={index} style={{ marginBottom: 12 }}>
                          {rec.sessionType && (
                            <>
                              <SmallText style={styles.subSectionLabel}>Session type</SmallText>
                              <BodyText style={styles.subSectionValue}>{rec.sessionType}</BodyText>
                            </>
                          )}
                          {rec.frequency && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Frequency
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>{rec.frequency}</BodyText>
                            </>
                          )}
                          {typeof rec.sessionCount === 'number' && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Count
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>{rec.sessionCount}</BodyText>
                            </>
                          )}
                          {rec.plans && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Plans
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>{rec.plans}</BodyText>
                            </>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                {firstAssessmentReport?.records?.plan && (
                  <View style={styles.subSection}>
                    <H3Text style={styles.groupTitle}>Treatment plan</H3Text>
                    <SmallText style={styles.subSectionLabel}>Advice</SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.plan.advice || 'No data yet'}
                    </BodyText>
                  </View>
                )}

                {firstAssessmentReport?.records?.document &&
                  firstAssessmentReport.records.document.length > 0 && (
                    <View style={styles.subSection}>
                      <H3Text style={styles.groupTitle}>Documents</H3Text>
                      {firstAssessmentReport.records.document.map((doc, index) => (
                        <View key={index} style={{ marginBottom: 12 }}>
                          {doc.documentName && (
                            <>
                              <SmallText style={styles.subSectionLabel}>Document name</SmallText>
                              <BodyText style={styles.subSectionValue}>
                                {doc.documentName}
                              </BodyText>
                            </>
                          )}
                          {doc.details && (
                            <>
                              <SmallText style={[styles.subSectionLabel, { marginTop: 4 }]}>
                                Details
                              </SmallText>
                              <BodyText style={styles.subSectionValue}>{doc.details}</BodyText>
                            </>
                          )}
                        </View>
                      ))}
                    </View>
                  )}

                {firstAssessmentReport?.records?.rpe?.value && (
                  <View style={styles.subSection}>
                    <H3Text style={styles.groupTitle}>RPE</H3Text>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.rpe.value}
                    </BodyText>
                  </View>
                )}

                {firstAssessmentReport?.records?.doctorsNote && (
                  <View style={styles.subSection}>
                    <H3Text style={styles.groupTitle}>Doctor&apos;s notes</H3Text>
                    <SmallText style={styles.subSectionLabel}>Notes</SmallText>
                    <BodyText style={styles.subSectionValue}>
                      {firstAssessmentReport.records.doctorsNote}
                    </BodyText>
                  </View>
                )}
              </View>
            ) : (
              <View style={styles.section}>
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
  groupTitle: {
    fontSize: 16,
    color: colors.primary,
    marginBottom: 4,
  },
  bodyChartImage: {
    width: '100%',
    height: 220,
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
});

export default ClinicalRecordsScreen;
