import React from 'react';
import { View, ScrollView, StyleSheet, useWindowDimensions } from 'react-native';
import { Card } from '../ui-atoms/Card';
import { H2Text, BodyText, SmallText } from '../ui-atoms/Typography';
import GradientLayout from '../layouts/GradientLayout';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import { colors } from '../../theme/colors';
import { twStyles } from '../../theme/utils';
import { fonts } from '../../theme/fonts';
import HealthRings from '../ui-molecules/HealthRings';

const GoalDetailsScreen = ({ navigation, route }) => {
  const { goal } = route.params;
  const { width } = useWindowDimensions();
  const isCompactScreen = width < 360;
  const progressRingSize = isCompactScreen ? 100 : 120;
  const progressTextSize = isCompactScreen ? 22 : 28;
  const statValueSize = isCompactScreen ? 14 : 18;
  const cardPadding = isCompactScreen ? 16 : 24;

  const capitalizeFirstLetter = (str) => {
    if (!str) return '';
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  return (
    <GradientLayout>
      <ScreenHeader title={goal.name} onBackPress={() => navigation.navigate('MainTabs')} />

      <ScrollView
        style={[twStyles.scrollContent, { paddingHorizontal: 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {goal.goals &&
          goal.goals.length > 0 &&
          goal.goals.map((g, idx) => {
            const achievements = g.achievements || [];
            const latestAchievement =
              achievements.length > 0 ? achievements[achievements.length - 1] : null;
            const currentValue = latestAchievement?.achievement || 0;
            const maxTarget = g.maxTarget || 1;
            const progressPercentage = Math.min((currentValue / maxTarget) * 100, 100);
            const color = colors.chartColors[idx % colors.chartColors.length];
            const lastUpdated = latestAchievement ? new Date(latestAchievement.updatedDate) : null;
            const targetDate = g.targetDate ? new Date(g.targetDate) : null;
            const priority = Number(g.priority);

            return (
              <Card key={g._id} style={{ marginBottom: 24, padding: cardPadding }}>
                <View style={[twStyles.center, styles.sectionSpacing]}>
                  <BodyText
                    style={[styles.goalName, isCompactScreen && styles.goalNameCompact]}
                    numberOfLines={3}
                    ellipsizeMode="tail"
                    maxFontSizeMultiplier={1.1}
                  >
                    {g.name}
                  </BodyText>
                  <SmallText
                    style={styles.categoryText}
                    numberOfLines={2}
                    maxFontSizeMultiplier={1.1}
                  >
                    {capitalizeFirstLetter(g.category)} Goal
                  </SmallText>
                </View>

                <View style={[twStyles.center, styles.sectionSpacing]}>
                  <View style={{ position: 'relative' }}>
                    <HealthRings
                      size={progressRingSize}
                      strokeWidth={8}
                      rings={[{ progress: progressPercentage, color }]}
                    />
                    <View style={[StyleSheet.absoluteFillObject, twStyles.center]}>
                      <H2Text
                        style={[styles.progressText, { fontSize: progressTextSize }]}
                        maxFontSizeMultiplier={1.1}
                      >
                        {Math.round(progressPercentage)}%
                      </H2Text>
                      <SmallText style={styles.progressLabel} maxFontSizeMultiplier={1.1}>
                        completed
                      </SmallText>
                    </View>
                  </View>
                </View>

                <View
                  style={[
                    styles.statsContainer,
                    isCompactScreen && styles.statsContainerCompact,
                    styles.sectionSpacing,
                  ]}
                >
                  <View style={[twStyles.center, styles.statBlock]}>
                    <BodyText
                      style={[styles.statValue, { fontSize: statValueSize }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.8}
                      maxFontSizeMultiplier={1.1}
                    >
                      {currentValue}
                    </BodyText>
                    <SmallText style={styles.statLabel} maxFontSizeMultiplier={1.1}>
                      Current
                    </SmallText>
                  </View>

                  <View style={styles.statDivider} />

                  <View style={[twStyles.center, styles.statBlock]}>
                    <BodyText
                      style={[styles.statValue, { fontSize: statValueSize }]}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                      minimumFontScale={0.8}
                      maxFontSizeMultiplier={1.1}
                    >
                      {maxTarget}
                    </BodyText>
                    <SmallText style={styles.statLabel} maxFontSizeMultiplier={1.1}>
                      Target
                    </SmallText>
                  </View>

                  <View style={styles.statDivider} />

                  <View style={[twStyles.center, styles.statBlock]}>
                    <BodyText
                      style={[styles.statValue, styles.unitValue, { fontSize: statValueSize }]}
                      numberOfLines={2}
                      adjustsFontSizeToFit
                      minimumFontScale={0.65}
                      maxFontSizeMultiplier={1.1}
                    >
                      {g.unit || 'reps'}
                    </BodyText>
                    <SmallText style={styles.statLabel} maxFontSizeMultiplier={1.1}>
                      Unit
                    </SmallText>
                  </View>
                </View>

                <View style={{ marginBottom: 20 }}>
                  <View style={[twStyles.row, twStyles['items-center'], { marginBottom: 16 }]}>
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color={colors.primary}
                      style={{ marginRight: 8 }}
                    />
                    <BodyText style={styles.sectionTitle} maxFontSizeMultiplier={1.1}>
                      Goal Details
                    </BodyText>
                  </View>

                  <View style={[twStyles.row, styles.detailRow, { marginBottom: 12 }]}>
                    <View style={[styles.detailColumn, styles.detailColumnSpacing]}>
                      <SmallText style={styles.metaLabel}>Priority</SmallText>
                      <View style={[twStyles.row, twStyles['items-center']]}>
                        <View
                          style={{
                            backgroundColor:
                              priority === 1 ? '#EF4444' : priority === 2 ? '#F59E0B' : '#10B981',
                            width: 8,
                            height: 8,
                            borderRadius: 4,
                            marginRight: 8,
                          }}
                        />
                        <BodyText
                          style={styles.detailValue}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.8}
                          maxFontSizeMultiplier={1.1}
                        >
                          {priority === 1 ? 'High' : priority === 2 ? 'Medium' : 'Low'}
                        </BodyText>
                      </View>
                    </View>

                    <View style={styles.detailColumn}>
                      <SmallText style={styles.metaLabel}>Status</SmallText>
                      <BodyText
                        style={[
                          styles.detailValue,
                          { color: g.status === 'IN_PROGRESS' ? '#F59E0B' : '#10B981' },
                        ]}
                        numberOfLines={2}
                        adjustsFontSizeToFit
                        minimumFontScale={0.8}
                        maxFontSizeMultiplier={1.1}
                      >
                        {g.status === 'IN_PROGRESS' ? 'In Progress' : g.status}
                      </BodyText>
                    </View>
                  </View>

                  <View style={[twStyles.row, styles.detailRow, { marginBottom: latestAchievement ? 20 : 0 }]}>
                    {targetDate && (
                      <View style={[styles.detailColumn, styles.detailColumnSpacing]}>
                        <SmallText style={styles.metaLabel}>Target Date</SmallText>
                        <BodyText
                          style={styles.detailValue}
                          numberOfLines={2}
                          adjustsFontSizeToFit
                          minimumFontScale={0.8}
                          maxFontSizeMultiplier={1.1}
                        >
                          {targetDate.toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </BodyText>
                      </View>
                    )}

                    {lastUpdated && (
                      <View style={styles.detailColumn}>
                        <SmallText style={styles.metaLabel}>Last Updated</SmallText>
                        <BodyText
                          style={styles.detailValue}
                          numberOfLines={2}
                          adjustsFontSizeToFit
                          minimumFontScale={0.8}
                          maxFontSizeMultiplier={1.1}
                        >
                          {lastUpdated.toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </BodyText>
                      </View>
                    )}
                  </View>
                </View>

                {latestAchievement && (
                  <View>
                    <View style={[twStyles.row, twStyles['items-center'], { marginBottom: 12 }]}>
                      <Ionicons
                        name="trophy-outline"
                        size={20}
                        color={colors.primary}
                        style={{ marginRight: 8 }}
                      />
                      <BodyText style={styles.sectionTitle} maxFontSizeMultiplier={1.1}>
                        Latest Achievement
                      </BodyText>
                    </View>

                    <View
                      style={{
                        backgroundColor: colors.active,
                        borderRadius: 12,
                        padding: 16,
                        borderLeftWidth: 4,
                        borderLeftColor: color,
                      }}
                    >
                      <View style={{ marginBottom: latestAchievement.notes ? 8 : 0 }}>
                        <BodyText
                          style={[
                            styles.achievementTitle,
                            isCompactScreen && styles.achievementTitleCompact,
                          ]}
                          numberOfLines={3}
                          ellipsizeMode="tail"
                          maxFontSizeMultiplier={1.1}
                        >
                          {latestAchievement.achievement}, {g.unit || 'reps'} -{' '}
                          {new Date(latestAchievement.updatedDate).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </BodyText>
                      </View>
                      {latestAchievement.notes && (
                        <SmallText
                          style={styles.achievementNotes}
                          numberOfLines={4}
                          ellipsizeMode="tail"
                          maxFontSizeMultiplier={1.1}
                        >
                          "{latestAchievement.notes}"
                        </SmallText>
                      )}
                    </View>
                  </View>
                )}
              </Card>
            );
          })}
      </ScrollView>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  sectionSpacing: {
    marginBottom: 24,
  },
  goalName: {
    fontFamily: fonts.dmSans.bold,
    fontSize: 20,
    textAlign: 'center',
    marginBottom: 4,
  },
  goalNameCompact: {
    fontSize: 18,
    lineHeight: 24,
  },
  categoryText: {
    color: colors.tertiary,
    textAlign: 'center',
  },
  progressText: {
    fontFamily: fonts.dmSans.bold,
    color: colors.primary,
    paddingTop: 6,
  },
  progressLabel: {
    color: colors.tertiary,
    fontSize: 12,
  },
  statsContainer: {
    backgroundColor: colors.active,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statsContainerCompact: {
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  statBlock: {
    flex: 1,
    minWidth: 0,
  },
  statDivider: {
    width: 1,
    backgroundColor: colors.borderGradient.start,
    marginHorizontal: 12,
  },
  statValue: {
    fontFamily: fonts.dmSans.bold,
    color: colors.primary,
    paddingTop: 6,
    textAlign: 'center',
  },
  unitValue: {
    lineHeight: 22,
  },
  statLabel: {
    color: colors.tertiary,
    textAlign: 'center',
  },
  sectionTitle: {
    fontFamily: fonts.dmSans.bold,
    fontSize: 16,
  },
  detailRow: {
    flexWrap: 'wrap',
  },
  detailColumn: {
    flex: 1,
    minWidth: 0,
  },
  detailColumnSpacing: {
    marginRight: 16,
  },
  metaLabel: {
    color: colors.tertiary,
    marginBottom: 4,
  },
  detailValue: {
    fontFamily: fonts.dmSans.medium,
    fontSize: 14,
  },
  achievementTitle: {
    fontFamily: fonts.dmSans.bold,
    fontSize: 18,
    color: colors.primary,
    lineHeight: 24,
  },
  achievementTitleCompact: {
    fontSize: 14,
    lineHeight: 20,
  },
  achievementNotes: {
    color: colors.tertiary,
    fontStyle: 'italic',
  },
});

export default GoalDetailsScreen;
