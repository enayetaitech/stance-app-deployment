import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { Card } from '../ui-atoms/Card';
import HealthRings from './HealthRings';
import { Ionicons } from '@expo/vector-icons';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const GoalItem = ({ title, color }) => {
  return (
    <View style={[twStyles.row, twStyles['items-center'], twStyles['mt-12']]}>
      <View
        style={[
          twStyles['w-10'],
          twStyles['h-10'],
          twStyles['rounded-full'],
          { backgroundColor: color },
        ]}
      />
      <SmallText style={[twStyles['ml-8'], { color: colors.primary }]}>{title}</SmallText>
    </View>
  );
};

export const GoalCard = ({ mainGoal, dateRange, subGoals, progressRings, onGoalPress }) => {
  // Clamp progress values for each ring
  const safeProgressRings = (progressRings || []).map((ring) => ({
    ...ring,
    progress: Math.max(0, Math.min(100, ring.progress)),
  }));
  console.log('safeProgressRings', safeProgressRings);

  return (
    <TouchableOpacity onPress={() => onGoalPress && onGoalPress(mainGoal)}>
      <Card>
        <View style={[twStyles.row, twStyles['justify-between'], twStyles['items-center']]}>
          <View style={twStyles['flex-1']}>
            <BodyText style={{ fontFamily: fonts.dmSans.semi }}>{mainGoal}</BodyText>
            <View
              style={[twStyles.row, twStyles['items-center'], twStyles['mt-4'], twStyles['mb-12']]}
            >
              <Ionicons name="time-outline" size={14} color={colors.tertiary} />
              <SmallText style={[twStyles['ml-4'], { color: colors.tertiary }]}>
                {dateRange}
              </SmallText>
            </View>

            {subGoals.map((goal, index) => (
              <GoalItem key={index} title={goal.title} color={colors.chartColors[index]} />
            ))}
          </View>

          <View
            style={[
              twStyles['w-90'],
              twStyles['h-90'],
              twStyles['justify-center'],
              twStyles['items-center'],
              twStyles['ml-10'],
              twStyles['mt-64'],
            ]}
          >
            <HealthRings size={65} strokeWidth={8} rings={safeProgressRings} />
          </View>
        </View>
      </Card>
    </TouchableOpacity>
  );
};
