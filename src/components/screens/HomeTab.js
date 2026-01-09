/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, View, TouchableOpacity, Image, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoalCard } from '../ui-molecules/GoalCard';
import GradientLayout from '../layouts/GradientLayout';
import { H1Text, H2Text, H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { Card } from '../ui-atoms/Card';
import { ErrorCard } from '../ui-molecules/ErrorCard';
import TabScreenHeader from '../ui-molecules/TabScreenHeader';
import SessionTypeModal from '../ui-molecules/SessionTypeModal';
import { Ionicons } from '@expo/vector-icons';
import { getGoalSets } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { PROFILE_IMAGE, DEFAULT_ORGANIZATION_ID } from '../../utils/constants';

/**
 * StatusFilter - Filter button component
 */
const StatusFilter = ({ title, active, onPress, onLayout }) => (
  <TouchableOpacity
    style={[
      {
        marginLeft: 8,
        borderRadius: 6,
        borderWidth: 1,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderColor: active ? colors.primary : colors.borderGradient.start,
        backgroundColor: active ? colors.info : '#FFFFFF',
      },
    ]}
    onPress={onPress}
    onLayout={onLayout}
  >
    <SmallText
      style={{
        color: active ? colors.primary : colors.tertiary,
        fontFamily: fonts.dmSans.medium,
        fontWeight: active ? '500' : '400',
        marginBottom: 0,
      }}
    >
      {title}
    </SmallText>
  </TouchableOpacity>
);

const HomeTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState('active');
  const [isLoading, setIsLoading] = useState(true);
  const [goalSets, setGoalSets] = useState([]);
  const [userData, setUserData] = useState(null);
  const [error, setError] = useState(null);
  const [showSessionTypeModal, setShowSessionTypeModal] = useState(false);
  const filterScrollRef = useRef(null);
  const filterPositions = useRef({}).current;

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const data = JSON.parse(userDataString);
        setUserData(data);
        await fetchGoalSets(data.user._id);
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const fetchGoalSets = async (patientId) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await getGoalSets(patientId);
      setGoalSets(response.goalSets || []);
    } catch (error) {
      console.log('Error fetching goal sets:', error);
      setError(error.message || 'Failed to load goals');
      setGoalSets([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookAppointment = () => {
    setShowSessionTypeModal(true);
  };

  const handleInPersonSelect = () => {
    setShowSessionTypeModal(false);

    // Get patient and organization info from stored data
    const patientId = userData?.user?._id || '';
    const organizationId = userData?.user?.profileData?.organization?._id || DEFAULT_ORGANIZATION_ID;

    navigation.navigate('InPersonBookingFlow', {
      patientId,
      organizationId,
    });
  };

  const handleOnlineSelect = () => {
    setShowSessionTypeModal(false);
    navigation.navigate('OnlineBookingFlow');
  };

  const handleGoalPress = (goal) => {
    navigation.navigate('GoalDetails', { goal: goal });
  };

  const handleFilterPress = (filter) => {
    setActiveFilter(filter);
    if (filterScrollRef.current && filterPositions[filter]) {
      filterScrollRef.current.scrollTo({
        x: filterPositions[filter],
        animated: true,
      });
    }
  };

  const handleFilterLayout = (filter, event) => {
    filterPositions[filter] = event.nativeEvent.layout.x;
  };

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  // Transform goal sets into the format expected by GoalCard
  const transformGoalSet = (goalSet) => {
    const goals = goalSet.goals || [];
    return {
      mainGoal: goalSet.name,
      dateRange:
        goals.length === 0
          ? 'No date range'
          : goals.length === 1
            ? new Date(goals[0].targetDate).toLocaleDateString()
            : `${new Date(goals[0].targetDate).toLocaleDateString()} - ${new Date(
                goals[goals.length - 1].targetDate,
              ).toLocaleDateString()}`,
      subGoals: goals.map((goal, index) => ({
        title: goal.name,
        color: colors.chartColors[index % colors.chartColors.length],
      })),
      progressRings: goals.map((goal, index) => {
        const achievements = goal.achievements || [];
        const latestAchievement =
          achievements.length > 0 ? achievements[achievements.length - 1].achievement : 0;
        const maxTarget = goal.maxTarget || 1;
        const progressPercentage = Math.min((latestAchievement / maxTarget) * 100, 100);

        return {
          progress: progressPercentage,
          color: colors.chartColors[index % colors.chartColors.length],
        };
      }),
    };
  };

  // Filter goal sets based on status
  const activeGoalSets = goalSets.filter((set) => set.status === 'IN_PROGRESS');
  const completedGoalSets = goalSets.filter((set) => set.status === 'COMPLETED');

  // Build full name from first + last and clean to avoid duplicated punctuation
  const rawFullName = `${userData?.user?.profileData?.firstName || ''} ${
    userData?.user?.profileData?.lastName || ''
  }`;
  const displayName = rawFullName.replace(/^[\s,.;:-]+/, '').trim() || 'User';
  // Extra guard: strip any commas/dots anywhere before rendering
  const safeDisplayName = displayName.replace(/[,.]+/g, '').trim() || 'User';

  if (isLoading) {
    return (
      <GradientLayout>
        <View style={[twStyles.container, twStyles.center]}>
          <BodyText>Loading...</BodyText>
        </View>
      </GradientLayout>
    );
  }

  return (
    <GradientLayout>
      <View style={twStyles.container}>
        <TabScreenHeader
          title={`Good Afternoon,`}
          subtitle={`${userData?.user?.profileData?.firstName || 'User'}!`}
          rightActions={[
            {
              icon: 'calendar-clear-outline',
              onPress: () => navigation.navigate('Calendar'),
            },
          ]}
          onProfilePress={handleProfilePress}
          useH1={true}
        />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={twStyles.scrollContent}
        >
          <PrimaryButton title="+ Book an appointment" onPress={handleBookAppointment} />

          <View
            style={[twStyles.row, twStyles['space-between'], twStyles['mt-40'], twStyles['mb-12']]}
          >
            <H3Text>My Goals: </H3Text>
            <View style={twStyles.row}>
              <StatusFilter
                title="Active"
                active={activeFilter === 'active'}
                onPress={() => handleFilterPress('active')}
                onLayout={(event) => handleFilterLayout('active', event)}
              />
              <StatusFilter
                title="Completed"
                active={activeFilter === 'completed'}
                onPress={() => handleFilterPress('completed')}
                onLayout={(event) => handleFilterLayout('completed', event)}
              />
            </View>
          </View>

          {error ? (
            <ErrorCard title="No Goals Available" subtitle={error} style={twStyles['mt-12']} />
          ) : (
            <>
              {activeFilter === 'active' &&
                (activeGoalSets.length > 0 ? (
                  activeGoalSets.map((goalSet, index) => (
                    <React.Fragment key={goalSet._id}>
                      <GoalCard
                        {...transformGoalSet(goalSet)}
                        onGoalPress={() => handleGoalPress(goalSet)}
                      />
                      {index < activeGoalSets.length - 1 && <View style={{ height: 16 }} />}
                    </React.Fragment>
                  ))
                ) : (
                  <ErrorCard
                    title="No Active Goals"
                    subtitle="You don't have any active goals at the moment."
                    icon={{
                      name: 'list-outline',
                      size: 48,
                      color: '#FF6B6B',
                    }}
                    style={twStyles['mt-12']}
                  />
                ))}

              {activeFilter === 'completed' &&
                (completedGoalSets.length > 0 ? (
                  completedGoalSets.map((goalSet, index) => (
                    <React.Fragment key={goalSet._id}>
                      <GoalCard
                        {...transformGoalSet(goalSet)}
                        onGoalPress={() => handleGoalPress(goalSet)}
                      />
                      {index < completedGoalSets.length - 1 && <View style={{ height: 16 }} />}
                    </React.Fragment>
                  ))
                ) : (
                  <ErrorCard
                    title="No Completed Goals"
                    subtitle="You haven't completed any goals yet."
                    icon={{
                      name: 'checkmark-circle-outline',
                      size: 48,
                      color: '#FF6B6B',
                    }}
                    style={twStyles['mt-12']}
                  />
                ))}
            </>
          )}

          <View style={[twStyles['mt-20']]}>
            <Card style={styles.chartCard}>
              <View style={styles.comingSoonContainer}>
                <H2Text style={styles.comingSoonText}>Coming Soon</H2Text>
                <BodyText style={styles.comingSoonDescription}>
                  We're working on bringing you detailed health charts and progress tracking. Check back soon!
                </BodyText>
              </View>
            </Card>
          </View>
        </ScrollView>
      </View>

      <SessionTypeModal
        visible={showSessionTypeModal}
        onClose={() => setShowSessionTypeModal(false)}
        onSelectInPerson={handleInPersonSelect}
        onSelectOnline={handleOnlineSelect}
      />
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  chartCard: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 200,
  },
  comingSoonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  comingSoonText: {
    color: colors.primary,
    fontFamily: fonts.dmSans.medium,
    marginBottom: 16,
    textAlign: 'center',
  },
  comingSoonDescription: {
    color: colors.tertiary,
    textAlign: 'center',
    fontSize: 16,
    lineHeight: 24,
    paddingHorizontal: 20,
  },
});

export default HomeTab;
