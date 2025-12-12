import React, { useState, useEffect } from "react";
import { View, ScrollView, ActivityIndicator } from "react-native";
import { ContentContainer, Card } from "../ui-atoms/Card";
import { H2Text, BodyText, SmallText } from "../ui-atoms/Typography";
import { PrimaryButton, SecondaryButton } from "../ui-atoms/Buttons";
import GradientLayout from "../layouts/GradientLayout";
import { Ionicons } from "@expo/vector-icons";
import MultipleInfoCard from "../ui-molecules/MultipleInfoCard";
import ScreenHeader from "../ui-molecules/ScreenHeader";
import { colors } from "../../theme/colors";
import { twStyles } from "../../theme/utils";
import { getAppointmentById } from "../../utils/network";
import { formatDate } from "../../utils/date-utils";
import { fonts } from "../../theme/fonts";
import HealthRings from "../ui-molecules/HealthRings";

const GoalDetailsScreen = ({ navigation, route }) => {
  const { goal } = route.params;

  return (
    <GradientLayout>
      <ScreenHeader
        title={goal.name}
        onBackPress={() => navigation.navigate("MainTabs")}
      />

      <ScrollView
        style={[twStyles["scrollContent"], { paddingHorizontal: 16 }]}
        showsVerticalScrollIndicator={false}
      >
        {goal.goals &&
          goal.goals.length > 0 &&
          goal.goals.map((g, idx) => {
            // Calculate progress
            const achievements = g.achievements || [];
            const latestAchievement =
              achievements.length > 0
                ? achievements[achievements.length - 1]
                : null;
            const currentValue = latestAchievement?.achievement || 0;
            const maxTarget = g.maxTarget || 1;
            const progressPercentage = Math.min(
              (currentValue / maxTarget) * 100,
              100
            );
            const color = colors.chartColors[idx % colors.chartColors.length];
            const lastUpdated = latestAchievement
              ? new Date(latestAchievement.updatedDate)
              : null;
            const targetDate = g.targetDate ? new Date(g.targetDate) : null;

            return (
              <Card key={g._id} style={{ marginBottom: 24, padding: 24 }}>
                {/* Goal Header */}
                <View style={[twStyles.center, { marginBottom: 24 }]}>
                  <BodyText
                    style={{
                      fontFamily: fonts.dmSans.bold,
                      fontSize: 20,
                      textAlign: "center",
                      marginBottom: 4,
                    }}
                  >
                    {g.name}
                  </BodyText>
                  <SmallText
                    style={{ color: colors.tertiary, textAlign: "center" }}
                  >
                    {g.category} Goal
                  </SmallText>
                </View>

                {/* Progress Ring */}
                <View style={[twStyles.center, { marginBottom: 24 }]}>
                  <View style={{ position: "relative" }}>
                    <HealthRings
                      size={120}
                      strokeWidth={8}
                      rings={[{ progress: progressPercentage, color }]}
                    />
                    <View
                      style={[
                        {
                          position: "absolute",
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                        },
                        twStyles.center,
                      ]}
                    >
                      <H2Text
                        style={{
                          fontSize: 28,
                          fontFamily: fonts.dmSans.bold,
                          color: colors.primary,
                          paddingTop: 6,
                        }}
                      >
                        {Math.round(progressPercentage)}%
                      </H2Text>
                      <SmallText
                        style={{ color: colors.tertiary, fontSize: 12 }}
                      >
                        completed
                      </SmallText>
                    </View>
                  </View>
                </View>

                {/* Current vs Target Stats */}
                <View
                  style={[
                    {
                      backgroundColor: colors.active,
                      borderRadius: 12,
                      padding: 16,
                      flexDirection: "row",
                      justifyContent: "space-between",
                      marginBottom: 24,
                    },
                  ]}
                >
                  <View style={twStyles.center}>
                    <BodyText
                      style={{
                        fontFamily: fonts.dmSans.bold,
                        fontSize: 20,
                        color: colors.primary,
                        paddingTop: 6,
                      }}
                    >
                      {currentValue}
                    </BodyText>
                    <SmallText style={{ color: colors.tertiary }}>
                      Current
                    </SmallText>
                  </View>
                  <View
                    style={[
                      {
                        width: 1,
                        backgroundColor: colors.borderGradient.start,
                        marginHorizontal: 16,
                      },
                    ]}
                  />
                  <View style={twStyles.center}>
                    <BodyText
                      style={{
                        fontFamily: fonts.dmSans.bold,
                        fontSize: 20,
                        color: colors.primary,
                        paddingTop: 6,
                      }}
                    >
                      {maxTarget}
                    </BodyText>
                    <SmallText style={{ color: colors.tertiary }}>
                      Target
                    </SmallText>
                  </View>
                  <View
                    style={[
                      {
                        width: 1,
                        backgroundColor: colors.borderGradient.start,
                        marginHorizontal: 16,
                      },
                    ]}
                  />
                  <View style={twStyles.center}>
                    <BodyText
                      style={{
                        fontFamily: fonts.dmSans.bold,
                        fontSize: 20,
                        color: colors.primary,
                        paddingTop: 6,
                      }}
                    >
                      {g.unit || "reps"}
                    </BodyText>
                    <SmallText style={{ color: colors.tertiary }}>
                      Unit
                    </SmallText>
                  </View>
                </View>

                {/* Goal Details Section */}
                <View style={{ marginBottom: 20 }}>
                  <View
                    style={[
                      twStyles.row,
                      twStyles["items-center"],
                      { marginBottom: 16 },
                    ]}
                  >
                    <Ionicons
                      name="information-circle-outline"
                      size={20}
                      color={colors.primary}
                      style={{ marginRight: 8 }}
                    />
                    <BodyText
                      style={{ fontFamily: fonts.dmSans.bold, fontSize: 16 }}
                    >
                      Goal Details
                    </BodyText>
                  </View>

                  <View style={[twStyles.row, { marginBottom: 12 }]}>
                    <View style={{ flex: 1, marginRight: 16 }}>
                      <SmallText
                        style={{ color: colors.tertiary, marginBottom: 4 }}
                      >
                        Priority
                      </SmallText>
                      <View style={[twStyles.row, twStyles["items-center"]]}>
                        <View
                          style={[
                            {
                              backgroundColor:
                                g.priority === 1
                                  ? "#EF4444"
                                  : g.priority === 2
                                  ? "#F59E0B"
                                  : "#10B981",
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              marginRight: 8,
                            },
                          ]}
                        />
                        <BodyText
                          style={{
                            fontFamily: fonts.dmSans.medium,
                            fontSize: 14,
                          }}
                        >
                          {g.priority === 1
                            ? "High"
                            : g.priority === 2
                            ? "Medium"
                            : "Low"}
                        </BodyText>
                      </View>
                    </View>

                    <View style={{ flex: 1 }}>
                      <SmallText
                        style={{ color: colors.tertiary, marginBottom: 4 }}
                      >
                        Status
                      </SmallText>
                      <BodyText
                        style={{
                          fontFamily: fonts.dmSans.medium,
                          fontSize: 14,
                          color:
                            g.status === "IN_PROGRESS" ? "#F59E0B" : "#10B981",
                        }}
                      >
                        {g.status === "IN_PROGRESS" ? "In Progress" : g.status}
                      </BodyText>
                    </View>
                  </View>

                  <View
                    style={[
                      twStyles.row,
                      { marginBottom: latestAchievement ? 20 : 0 },
                    ]}
                  >
                    {targetDate && (
                      <View style={{ flex: 1, marginRight: 16 }}>
                        <SmallText
                          style={{ color: colors.tertiary, marginBottom: 4 }}
                        >
                          Target Date
                        </SmallText>
                        <BodyText
                          style={{
                            fontFamily: fonts.dmSans.medium,
                            fontSize: 14,
                          }}
                        >
                          {targetDate.toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </BodyText>
                      </View>
                    )}

                    {lastUpdated && (
                      <View style={{ flex: 1 }}>
                        <SmallText
                          style={{ color: colors.tertiary, marginBottom: 4 }}
                        >
                          Last Updated
                        </SmallText>
                        <BodyText
                          style={{
                            fontFamily: fonts.dmSans.medium,
                            fontSize: 14,
                          }}
                        >
                          {lastUpdated.toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                          })}
                        </BodyText>
                      </View>
                    )}
                  </View>
                </View>

                {/* Latest Achievement Section */}
                {latestAchievement && (
                  <View>
                    <View
                      style={[
                        twStyles.row,
                        twStyles["items-center"],
                        { marginBottom: 12 },
                      ]}
                    >
                      <Ionicons
                        name="trophy-outline"
                        size={20}
                        color={colors.primary}
                        style={{ marginRight: 8 }}
                      />
                      <BodyText
                        style={{ fontFamily: fonts.dmSans.bold, fontSize: 16 }}
                      >
                        Latest Achievement
                      </BodyText>
                    </View>

                    <View
                      style={[
                        {
                          backgroundColor: colors.active,
                          borderRadius: 12,
                          padding: 16,
                          borderLeftWidth: 4,
                          borderLeftColor: color,
                        },
                      ]}
                    >
                      <View
                        style={{
                          marginBottom: latestAchievement.notes ? 8 : 0,
                        }}
                      >
                        <BodyText
                          style={{
                            fontFamily: fonts.dmSans.bold,
                            fontSize: 20,
                            color: colors.primary,
                          }}
                        >
                          {latestAchievement.achievement}, {g.unit || "reps"} —{" "}
                          {new Date(
                            latestAchievement.updatedDate
                          ).toLocaleDateString("en-GB", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </BodyText>
                      </View>
                      {latestAchievement.notes && (
                        <SmallText
                          style={{
                            color: colors.tertiary,
                            fontStyle: "italic",
                          }}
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

export default GoalDetailsScreen;
