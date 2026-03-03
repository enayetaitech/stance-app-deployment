import React from 'react';
import { ScrollView, View } from 'react-native';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BodyMetricCard from '../ui-molecules/BodyMetricCard';
import { ErrorCard } from '../ui-molecules/ErrorCard';
import { H3Text } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';

/**
 * BodyMetricsListScreen - Displays all body metrics exercises in a full screen
 * Similar to the "Results" screen in the VALD app
 * @param {Object} props - Component props
 * @param {Object} props.navigation - React Navigation object
 * @param {Object} props.route - Route object containing navigation params
 * @param {Array} props.route.params.valdData - Array of body metrics
 */
const BodyMetricsListScreen = ({ navigation, route }) => {
  const { valdData } = route.params || {};

  const handleMetricPress = (metric) => {
    navigation.navigate('MetricDetailScreen', {
      exerciseName: metric.exerciseName,
      exerciseData: metric.rawData,
      exerciseId: metric.id, // Pass the raw exercise key for metadata lookup
    });
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Body Metrics" />
      <ScrollView
        style={[twStyles.scrollContent, { paddingHorizontal: 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {!valdData || valdData.length === 0 ? (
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
            <H3Text style={{ marginBottom: 12, marginTop: 8 }}>All Tests</H3Text>
            {valdData.map((metric) => (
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
      </ScrollView>
    </GradientLayout>
  );
};

export default BodyMetricsListScreen;
