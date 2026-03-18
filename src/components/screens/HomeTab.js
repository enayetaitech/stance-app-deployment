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
import BodyMetricCard from '../ui-molecules/BodyMetricCard';
import StanceHealthLoader from '../ui-molecules/StanceHealthLoader';
import { Ionicons } from '@expo/vector-icons';
import { getGoalSets, getValdData, getValdExerciseMetadata } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { PROFILE_IMAGE, DEFAULT_ORGANIZATION_ID } from '../../utils/constants';
import { getExerciseDisplayName, setMetadataCache, getMetadataCache } from '../../utils/valdExerciseMapper';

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
  const [valdData, setValdData] = useState(null);
  const [isLoadingVald, setIsLoadingVald] = useState(false);
  const [valdError, setValdError] = useState(null);
  const [exerciseMetadata, setExerciseMetadata] = useState(null);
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
        // Fetch exercise metadata first (only once)
        const metadata = await fetchExerciseMetadata();
        await fetchGoalSets(data.user._id);
        // Fetch VALD data using the user's ID as stanceId
        await fetchValdData(data.user._id, metadata);
      }
    } catch (error) {
      console.log('Error loading user data:', error);
    }
  };

  const fetchExerciseMetadata = async () => {
    try {
      // Check if metadata is already cached
      const cached = getMetadataCache();
      if (cached) {
        console.log('📦 Using cached exercise metadata:', cached.length, 'entries');
        setExerciseMetadata(cached);
        return cached;
      }

      console.log('🔄 Fetching exercise metadata from API...');
      const response = await getValdExerciseMetadata();
      console.log('📥 Metadata API response:', response);
      
      const metadata = response?.valdExerciseMetadata || [];
      console.log(`✅ Fetched ${metadata.length} exercise metadata entries`);
      
      if (metadata.length > 0) {
        console.log('📋 First 3 metadata entries:', metadata.slice(0, 3));
      }
      
      setExerciseMetadata(metadata);
      setMetadataCache(metadata);
      return metadata;
    } catch (error) {
      console.log('⚠️ Error fetching exercise metadata:', error);
      console.log('⚠️ Error details:', error.message, error.stack);
      setExerciseMetadata([]);
      return [];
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

  const fetchValdData = async (stanceId, metadata = null) => {
    try {
      setIsLoadingVald(true);
      setValdError(null);
      
      const response = await getValdData(stanceId);
      const valdDataResponse = response?.valdData;
      
      if (!valdDataResponse) {
        setValdData([]);
        return;
      }
      
      // The new API returns clean data directly
      const valdDataWithTimestamp = {
        is_forceframe: valdDataResponse.is_forceframe,
        is_forcedeck: valdDataResponse.is_forcedeck,
        is_dynamo: valdDataResponse.is_dynamo,
        forceFrame: valdDataResponse.forceFrame,
        forceDeck: valdDataResponse.forceDeck,
        dynamo: valdDataResponse.dynamo,
        lastRecordedUtc: valdDataResponse.lastRecordedUtc,
      };
      
      const transformedMetrics = transformValdDataToMetrics(valdDataWithTimestamp, metadata);
      setValdData(transformedMetrics);
    } catch (error) {
      console.log('Error fetching VALD data:', error);
      setValdError(error.message || 'Failed to load body metrics');
      setValdData([]);
    } finally {
      setIsLoadingVald(false);
    }
  };

  const transformValdDataToMetrics = (valdData, metadata = null) => {
    console.log('🔍 Transforming VALD data');
    
    // Use passed metadata parameter first, fallback to state
    const activeMetadata = metadata || exerciseMetadata;
    console.log('📊 exerciseMetadata:', activeMetadata ? `${activeMetadata.length} entries` : 'NULL/UNDEFINED');
    console.log('📊 Device flags:', {
      is_forceframe: valdData?.is_forceframe,
      is_forcedeck: valdData?.is_forcedeck,
      is_dynamo: valdData?.is_dynamo,
    });
    
    const metrics = [];
    
    // ForceFrame: Look for graph object with sub-objects containing graph_type
    const findForceFrameGraph = (exerciseData) => {
      if (!exerciseData?.graph || typeof exerciseData.graph !== 'object') {
        return null;
      }
      
      // Priority order for ForceFrame graphs (impulse is most common)
      const priority = ['impulse', 'maxForce', 'avgForce', 'repetitions'];
      
      for (const key of priority) {
        const graphObj = exerciseData.graph[key];
        if (graphObj && graphObj.graph_type) {
          return graphObj;
        }
      }
      
      // Fallback: find any graph with graph_type
      for (const [key, value] of Object.entries(exerciseData.graph)) {
        if (value && typeof value === 'object' && value.graph_type) {
          return value;
        }
      }
      
      return null;
    };
    
    // ForceDeck/Dynamo: Look for data object with metrics containing left/right/trial
    const findForceDeckGraph = (exerciseData) => {
      if (!exerciseData?.data || typeof exerciseData.data !== 'object') {
        return null;
      }
      
      // Priority order for ForceDeck metrics
      const priority = [
        'concentricMeanPowerBm',
        'jumpHeightImpDis',
        'concentricMeanForce',
        'peakPowerBm',
        'flightTime',
        'concentricPeakVelocity',
        'concentricImpulse',
        'meanVelocityAnteriorPosterior',
        'copRangeAnteriorPosterior'
      ];
      
      for (const key of priority) {
        const metric = exerciseData.data[key];
        if (metric && (metric.left || metric.right || metric.trial)) {
          // Convert ForceDeck data structure to graph-like structure
          const sessionDates = exerciseData.sessionDates || [];
          return {
            graph_type: 'line',
            x_axis_entities: sessionDates,
            y_axis_entities_left: metric.left?.values || [],
            y_axis_entities_right: metric.right?.values || [],
            y_axis_entities_asym: metric.asym?.values || [],
            unit: '', // ForceDeck doesn't always have units in the data
            y_axis_label: key.replace(/([A-Z])/g, ' $1').trim(),
          };
        }
      }
      
      return null;
    };
    
    const extractChartData = (graphData) => {
      if (!graphData) {
        return null;
      }
      
      const chartType = graphData.graph_type === 'line' ? 'line' : 'bar';
      
      // Handle multiple field name conventions:
      // - y_axis_entities_left/right (some ForceFrame data)
      // - x_axis_entity_left/right (other ForceFrame data)
      // - y_axis_entity_left/right (ForceDeck converted data)
      const leftData = graphData.y_axis_entities_left || graphData.y_axis_entity_left || graphData.x_axis_entity_left || [];
      const rightData = graphData.y_axis_entities_right || graphData.y_axis_entity_right || graphData.x_axis_entity_right || [];
      const asymData = graphData.y_axis_entities_asym || graphData.y_axis_entity_asym || graphData.x_axis_entity_asym || [];
      const labels = graphData.x_axis_entities || graphData.x_vals || [];
      
      if (leftData.length > 0 || rightData.length > 0) {
        return {
          type: chartType,
          leftData: leftData,
          rightData: rightData,
          asymData: asymData,
          labels: labels,
        };
      }
      
      if (graphData.y_axis_entities && graphData.y_axis_entities.length > 0) {
        return {
          type: chartType,
          data: graphData.y_axis_entities,
          labels: labels,
        };
      }
      
      return null;
    };
    
    // Process ForceFrame exercises
    const processForceFrameExercises = (exercises) => {
      if (!exercises || typeof exercises !== 'object') {
        return;
      }
      
      console.log(`📦 Processing ForceFrame data`);
      Object.entries(exercises).forEach(([exerciseName, exerciseData]) => {
        console.log(`\n🏋️ Processing ForceFrame exercise: ${exerciseName}`);
        
        if (!exerciseData || typeof exerciseData !== 'object') {
          console.log(`⚠️ Skipping ${exerciseName}: no data`);
          return;
        }
        
        // Don't skip exercises without sessionDates - they may have sessionDate
        
        const graphData = findForceFrameGraph(exerciseData);
        const chartData = extractChartData(graphData);
        
        console.log(`📈 ForceFrame chartData for ${exerciseName}:`, chartData ? 'FOUND' : 'NULL');
        
        // Get display name from metadata
        const displayName = activeMetadata 
          ? getExerciseDisplayName(exerciseName, activeMetadata)
          : exerciseName;
        
        console.log(`🏷️ Exercise name mapping: "${exerciseName}" → "${displayName}"`);
        
        metrics.push({
          id: exerciseName,
          exerciseName: displayName, // Use display name instead of raw key
          asymmetrySide: exerciseData.asymmetry_side 
            ? exerciseData.asymmetry_side.charAt(0).toUpperCase() + exerciseData.asymmetry_side.slice(1).toLowerCase()
            : null,
          asymmetryPercentage: exerciseData.asymmetry_val ?? null,
          chartData: chartData,
          rawData: exerciseData,
          lastRecordedUtc: valdData.lastRecordedUtc || null,
          deviceType: 'forceframe',
        });
      });
    };
    
    // Process ForceDeck/Dynamo exercises
    const processForceDeckExercises = (exercises, deviceType) => {
      if (!exercises || typeof exercises !== 'object') {
        return;
      }
      
      console.log(`📦 Processing ${deviceType} data`);
      Object.entries(exercises).forEach(([exerciseName, exerciseData]) => {
        console.log(`\n🏋️ Processing ${deviceType} exercise: ${exerciseName}`);
        
        if (!exerciseData || typeof exerciseData !== 'object') {
          console.log(`⚠️ Skipping ${exerciseName}: no data`);
          return;
        }
        
        // Don't skip exercises without sessionDates - they may have sessionDate
        
        const graphData = findForceDeckGraph(exerciseData);
        const chartData = extractChartData(graphData);
        
        console.log(`📈 ${deviceType} chartData for ${exerciseName}:`, chartData ? 'FOUND' : 'NULL');
        
        // Get display name from metadata
        const displayName = activeMetadata 
          ? getExerciseDisplayName(exerciseName, activeMetadata)
          : exerciseName;
        
        console.log(`🏷️ Exercise name mapping: "${exerciseName}" → "${displayName}"`);
        
        metrics.push({
          id: exerciseName,
          exerciseName: displayName, // Use display name instead of raw key
          asymmetrySide: exerciseData.asymmetry_side 
            ? exerciseData.asymmetry_side.charAt(0).toUpperCase() + exerciseData.asymmetry_side.slice(1).toLowerCase()
            : null,
          asymmetryPercentage: exerciseData.asymmetry_val ?? null,
          chartData: chartData,
          rawData: exerciseData,
          lastRecordedUtc: valdData.lastRecordedUtc || null,
          deviceType: deviceType,
        });
      });
    };
    
    // Process ForceFrame data
    if (valdData?.is_forceframe && valdData?.forceFrame) {
      processForceFrameExercises(valdData.forceFrame);
    }
    
    // Process ForceDeck data
    if (valdData?.is_forcedeck && valdData?.forceDeck) {
      processForceDeckExercises(valdData.forceDeck, 'forcedeck');
    }
    
    // Process Dynamo data
    if (valdData?.is_dynamo && valdData?.dynamo) {
      processForceDeckExercises(valdData.dynamo, 'dynamo');
    }
    
    console.log('\n✅ Transformed metrics:', metrics.length, 'exercises');
    console.log('📊 Metrics with charts:', metrics.filter(m => m.chartData).length);
    return metrics;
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

  const handleMetricPress = (metric) => {
    navigation.navigate('MetricDetailScreen', {
      exerciseName: metric.exerciseName,
      exerciseData: metric.rawData,
      exerciseId: metric.id, // Pass the raw exercise key for metadata lookup
    });
  };

  const handleViewAllMetrics = () => {
    navigation.navigate('BodyMetricsListScreen', {
      valdData: valdData,
    });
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
          title={(() => { const h = new Date().getHours(); return h < 12 ? 'Good Morning,' : h < 17 ? 'Good Afternoon,' : h < 21 ? 'Good Evening,' : 'Good Night,'; })()}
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
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <H3Text>Body Metrics</H3Text>
              <TouchableOpacity 
                onPress={handleViewAllMetrics}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}
              >
                <BodyText style={{ color: colors.primary, fontFamily: fonts.dmSans.medium, fontSize: 14 }}>
                  View All
                </BodyText>
                <Ionicons name="chevron-forward" size={18} color={colors.primary} />
              </TouchableOpacity>
            </View>
            
            {isLoadingVald ? (
              <Card style={styles.chartCard}>
                <StanceHealthLoader />
              </Card>
            ) : valdError ? (
              <ErrorCard
                title="Unable to Load Body Metrics"
                subtitle={valdError}
                icon={{
                  name: 'alert-circle-outline',
                  size: 48,
                  color: '#FF6B6B',
                }}
                style={twStyles['mt-12']}
                action={{
                  label: 'Retry',
                  onPress: () => {
                    if (userData?.user?._id) {
                      fetchValdData(userData.user._id, exerciseMetadata);
                    }
                  },
                }}
              />
            ) : !valdData || valdData.length === 0 ? (
              <ErrorCard
                title="No Body Metrics Available"
                subtitle="Body metrics will appear here once you complete a VALD assessment."
                icon={{
                  name: 'fitness-outline',
                  size: 48,
                  color: '#FF6B6B',
                }}
                style={twStyles['mt-12']}
              />
            ) : (
              <>
                {valdData.slice(0, 2).map((metric, index) => (
                  <BodyMetricCard
                    key={metric.id}
                    exerciseName={metric.exerciseName}
                    asymmetrySide={metric.asymmetrySide}
                    asymmetryPercentage={metric.asymmetryPercentage}
                    chartData={metric.chartData}
                    rawData={metric.rawData}
                    lastRecordedUtc={metric.lastRecordedUtc}
                    deviceType={metric.deviceType}
                    onPress={() => handleMetricPress(metric)}
                  />
                ))}
              </>
            )}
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
});

export default HomeTab;
