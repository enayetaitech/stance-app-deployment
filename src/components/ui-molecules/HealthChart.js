import React from 'react';
import { View, StyleSheet, Dimensions, Text } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { H3Text } from '../ui-atoms/Typography';
import { Card } from '../ui-atoms/Card';

const screenWidth = Dimensions.get('window').width;

/**
 * HealthChart - Component to display health metrics over time
 * @param {Object} props - Component props
 * @param {Array} props.data1 - First dataset (blue line)
 * @param {Array} props.data2 - Second dataset (orange line)
 * @param {Array} props.labels - X-axis labels (months)
 * @param {String} props.title - Chart title
 */
const HealthChart = ({
  data1 = [110, 180, 140, 160, 200],
  data2 = [200, 140, 200, 170, 140],
  labels = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar'],
  title = 'Knee Extension: Seated (90)',
  style = {},
}) => {
  const data = {
    labels: labels,
    datasets: [
      {
        data: data1,
        color: (opacity = 1) => `rgba(65, 105, 225, ${opacity})`, // Blue line
        strokeWidth: 2,
      },
      {
        data: data2,
        color: (opacity = 1) => `rgba(255, 165, 0, ${opacity})`, // Orange line
        strokeWidth: 2,
      },
    ],
    legend: ['Strength', 'Flexibility'],
  };

  const chartConfig = {
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity * 0.3})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity * 0.7})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '1',
    },
    propsForBackgroundLines: {
      strokeDasharray: '', // Solid lines
      strokeWidth: 0.5,
      stroke: 'rgba(0, 0, 0, 0.05)',
    },
    propsForLabels: {
      fontSize: 10,
      fontWeight: '400',
    },
    formatYLabel: (value) => (value === '0' ? '' : value),
  };

  // Calculate chart width accounting for container padding
  const chartWidth = screenWidth - 72; // 20px container margin + 16px padding on each side

  return (
    <Card style={style}>
      {title && <H3Text>{title}</H3Text>}
      <LineChart
        data={data}
        width={chartWidth}
        height={180}
        chartConfig={chartConfig}
        bezier
        style={styles.chart}
        withInnerLines={true}
        withOuterLines={false}
        withHorizontalLabels={true}
        withVerticalLabels={true}
        withDots={true}
        segments={3}
        fromZero={true}
        transparent={true}
        yAxisInterval={100}
        yAxisSuffix=""
      />
    </Card>
  );
};

const styles = StyleSheet.create({
  chart: {
    marginVertical: 8,
    borderRadius: 8,
  },
});

export default HealthChart;
