import React, { useState, useEffect } from 'react';
import { View, ScrollView, ActivityIndicator } from 'react-native';
import { ContentContainer, Card } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { PrimaryButton, SecondaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import MultipleInfoCard from '../ui-molecules/MultipleInfoCard';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { getAppointmentById } from '../../utils/network';
import { formatDate } from '../../utils/date-utils';
import { fonts } from '../../theme/fonts';
import HealthRings from '../ui-molecules/HealthRings';

const GoalDetailsScreen = ({ navigation, route }) => {
  const { goal } = route.params;

  return (
    <GradientLayout>
      <ScreenHeader title={goal.name} onBackPress={() => navigation.navigate('MainTabs')} />

      <ScrollView
        style={[twStyles["scrollContent"], twStyles["mt-40"]]}
        showsVerticalScrollIndicator={false}
      >
        {goal.goals && goal.goals.length > 0 && goal.goals.map((g, idx) => {
          // Calculate progress
          const achievements = g.achievements || [];
          const latestAchievement = achievements.length > 0 ? achievements[achievements.length - 1].achievement : 0;
          const maxTarget = g.maxTarget || 1;
          const progressPercentage = Math.min((latestAchievement / maxTarget) * 100, 100);
          const color = colors.chartColors[idx % colors.chartColors.length];
          console.log('Goal details progress:', progressPercentage, '% for goal', g.name, 'latest:', latestAchievement, 'target:', maxTarget);
          return (
            <Card key={g._id} style={{ marginBottom: 12 }}>
              <View style={[twStyles.row, twStyles["space-between"], { alignItems: 'center' }]}>  
                <View style={{ flex: 1 }}>
                  <BodyText style={{ fontWeight: '600', marginBottom: 20 }}>{g.name}</BodyText>
                  <H2Text style={{ fontSize: 40, lineHeight: 48, fontFamily: fonts.dmSans.semi }}>{Math.round(progressPercentage)}%</H2Text>
                  <SmallText style={{ color: colors.tertiary }}>completed</SmallText>
                </View>
                <View style={{ marginLeft: 12 }}>
                  <HealthRings 
                    size={60} 
                    strokeWidth={7}
                    rings={[{ progress: progressPercentage, color }]}
                  />
                </View>
              </View>
            </Card>
          );
        })}
      </ScrollView>

    </GradientLayout>
  );
};

export default GoalDetailsScreen; 