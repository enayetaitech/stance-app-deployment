import React from 'react';
import { View, TouchableOpacity, StyleSheet, useWindowDimensions } from 'react-native';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { Card } from '../ui-atoms/Card';
import HealthRings from './HealthRings';
import { Ionicons } from '@expo/vector-icons';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const GoalItem = ({ title, color }) => {
  return (
    <View style={[twStyles.row, twStyles['items-center'], twStyles['mt-12'], styles.goalItem]}>
      <View
        style={[
          twStyles['w-10'],
          twStyles['h-10'],
          twStyles['rounded-full'],
          { backgroundColor: color },
        ]}
      />
      <SmallText
        style={[twStyles['ml-8'], { color: colors.primary }, styles.goalItemText]}
        numberOfLines={2}
        ellipsizeMode="tail"
        maxFontSizeMultiplier={1.1}
      >
        {title}
      </SmallText>
    </View>
  );
};

export const GoalCard = ({ mainGoal, dateRange, subGoals, progressRings, onGoalPress }) => {
  const { width } = useWindowDimensions();
  // Clamp progress values for each ring
  const safeProgressRings = (progressRings || []).map((ring) => ({
    ...ring,
    progress: Math.max(0, Math.min(100, ring.progress)),
  }));
  const isCompactScreen = width < 360;
  const ringSize = isCompactScreen ? 56 : 65;
  const ringContainerSize = isCompactScreen ? 76 : 90;

  
  return (
    <TouchableOpacity onPress={() => onGoalPress && onGoalPress(mainGoal)}>
      <Card>
        <View style={[twStyles.row, twStyles['justify-between'], styles.cardContent]}>
          <View style={styles.contentColumn}>
            <BodyText
              style={[styles.mainGoalText, isCompactScreen && styles.mainGoalTextCompact]}
              numberOfLines={2}
              ellipsizeMode="tail"
              maxFontSizeMultiplier={1.1}
            >
              {mainGoal}
            </BodyText>
            <View
              style={[
                twStyles.row,
                twStyles['items-center'],
                twStyles['mt-4'],
                twStyles['mb-12'],
                styles.dateRow,
              ]}
            >
              <Ionicons name="time-outline" size={14} color={colors.tertiary} />
              <SmallText
                style={[twStyles['ml-4'], { color: colors.tertiary }, styles.dateText]}
                numberOfLines={1}
                ellipsizeMode="tail"
                maxFontSizeMultiplier={1.1}
              >
                {dateRange}
              </SmallText>
            </View>

            {subGoals.map((goal, index) => (
              <GoalItem key={index} title={goal.title} color={colors.chartColors[index]} />
            ))}
          </View>

          <View
              style={[
                twStyles['justify-center'],
                twStyles['items-center'],
                twStyles['ml-10'],
                styles.ringContainer,
                {
                  width: ringContainerSize,
                  height: ringContainerSize,
                },
              ]}
            >
              <HealthRings size={ringSize} strokeWidth={8} rings={safeProgressRings} />
            </View>
          </View>
      </Card>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContent: {
    alignItems: 'flex-start',
  },
  contentColumn: {
    flex: 1,
    minWidth: 0,
  },
  mainGoalText: {
    fontFamily: fonts.dmSans.semi,
    flexShrink: 1,
  },
  mainGoalTextCompact: {
    fontSize: 13,
    lineHeight: 18,
  },
  dateRow: {
    minWidth: 0,
  },
  dateText: {
    flex: 1,
    minWidth: 0,
  },
  goalItem: {
    minWidth: 0,
  },
  goalItemText: {
    flex: 1,
    minWidth: 0,
  },
  ringContainer: {
    alignSelf: 'center',
    marginTop: 8,
  },
});
