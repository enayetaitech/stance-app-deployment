import React, { useState, useRef } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from "react-native";
import { ContentContainer } from "../ui-atoms/Card";
import {
  H1Text,
  H2Text,
  BodyText,
  H3Text,
  SmallText,
} from "../ui-atoms/Typography";
import GradientLayout from "../layouts/GradientLayout";
import { Ionicons } from "@expo/vector-icons";
import { fonts } from "../../theme/fonts";
import TabScreenHeader from "../ui-molecules/TabScreenHeader";
import { twStyles } from "../../theme/utils";
import { SAMPLE_REGIMEN_DATA } from "../../utils/constants";
import { colors } from "../../theme/colors";

const StatusFilter = ({ title, active, onPress, onLayout }) => (
  <TouchableOpacity
    style={[styles.filterButton, active && styles.filterButtonActive]}
    onPress={onPress}
    onLayout={onLayout}
  >
    <BodyText style={[styles.filterText, active && styles.filterTextActive]}>
      {title}
    </BodyText>
  </TouchableOpacity>
);

const ExerciseItem = ({ name, completed }) => (
  <View style={styles.exerciseItem}>
    <View
      style={[styles.exerciseDot, completed && styles.exerciseDotCompleted]}
    />
    <SmallText
      style={[styles.exerciseName, !completed && styles.exerciseNamePending]}
    >
      {name}
    </SmallText>
  </View>
);

const RegimenCard = ({ regimen, onPress }) => (
  <TouchableOpacity style={styles.regimenCard} onPress={onPress}>
    <View style={styles.regimenHeader}>
      <View style={styles.regimenHeaderText}>
        <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
          {regimen.title}
        </BodyText>
        <SmallText style={styles.durationText}>
          <Ionicons name="time" size={12} color="#6B6B6B" /> {regimen.duration}
        </SmallText>
      </View>
      <BodyText style={styles.progressText}>{regimen.progress}</BodyText>
    </View>
    <View style={styles.exerciseList}>
      {regimen.exercises.map((exercise, index) => (
        <ExerciseItem
          key={`${regimen.id}-${index}`}
          name={exercise.name}
          completed={exercise.completed}
        />
      ))}
    </View>
  </TouchableOpacity>
);

const RegimenTab = ({ navigation }) => {
  const [activeFilter, setActiveFilter] = useState("all");
  const filterScrollRef = useRef(null);
  const filterPositions = useRef({}).current;
  const filterWidths = useRef({}).current;

  const handleFilterPress = (filter) => {
    if (filter === activeFilter) return;

    setActiveFilter(filter);
    // Scroll to the position of the selected filter
    if (filterScrollRef.current && filterPositions[filter] !== undefined) {
      filterScrollRef.current.scrollTo({
        x: Math.max(0, filterPositions[filter]),
        animated: true,
      });
    }
  };

  const handleFilterLayout = (filter, event) => {
    const { x, width } = event.nativeEvent.layout;
    // Store both position and width of each filter button
    filterPositions[filter] = x;
    filterWidths[filter] = width;
  };

  const handleRegimenPress = (regimen) => {
    if (!regimen?.id) {
      console.warn("Invalid regimen data:", regimen);
      return;
    }
    navigation.navigate("RegimenDetails", { regimenId: regimen.id, regimen });
  };

  const renderRegimenSection = (title, regimens) => {
    if (!regimens || regimens.length === 0) return null;
    return (
      <View style={styles.section}>
        <H3Text>{title}</H3Text>
        {regimens.map((regimen) => (
          <RegimenCard
            key={regimen.id}
            regimen={regimen}
            onPress={() => handleRegimenPress(regimen)}
          />
        ))}
      </View>
    );
  };

  const getFilteredRegimens = () => {
    if (!SAMPLE_REGIMEN_DATA) return {};

    switch (activeFilter) {
      case "notStarted":
        return { notStarted: SAMPLE_REGIMEN_DATA.notStarted || [] };
      case "completed":
        return { completed: SAMPLE_REGIMEN_DATA.completed || [] };
      case "inProgress":
        return { inProgress: SAMPLE_REGIMEN_DATA.inProgress || [] };
      default:
        return {
          inProgress: SAMPLE_REGIMEN_DATA.inProgress || [],
          completed: SAMPLE_REGIMEN_DATA.completed || [],
          notStarted: SAMPLE_REGIMEN_DATA.notStarted || [],
        };
    }
  };

  return (
    <GradientLayout>
      <View style={twStyles.container}>
        <TabScreenHeader
          title="Your"
          subtitle="Regimen List"
          onProfilePress={() => navigation.navigate("Profile")}
        />

        <ScrollView
          style={styles.scrollView}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.filterWrapper}>
            <ScrollView
              ref={filterScrollRef}
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.filterScroll}
              contentContainerStyle={styles.filterContainer}
            >
              <View style={styles.filterItem}>
                <StatusFilter
                  title="All"
                  active={activeFilter === "all"}
                  onPress={() => handleFilterPress("all")}
                  onLayout={(event) => handleFilterLayout("all", event)}
                />
              </View>
              <View style={styles.filterItem}>
                <StatusFilter
                  title="Not Started"
                  active={activeFilter === "notStarted"}
                  onPress={() => handleFilterPress("notStarted")}
                  onLayout={(event) => handleFilterLayout("notStarted", event)}
                />
              </View>
              <View style={styles.filterItem}>
                <StatusFilter
                  title="Completed"
                  active={activeFilter === "completed"}
                  onPress={() => handleFilterPress("completed")}
                  onLayout={(event) => handleFilterLayout("completed", event)}
                />
              </View>
              <View style={styles.filterItem}>
                <StatusFilter
                  title="In-Progress"
                  active={activeFilter === "inProgress"}
                  onPress={() => handleFilterPress("inProgress")}
                  onLayout={(event) => handleFilterLayout("inProgress", event)}
                />
              </View>
            </ScrollView>
          </View>

          <ContentContainer style={styles.contentContainer}>
            {renderRegimenSection(
              "In-Progress",
              getFilteredRegimens().inProgress
            )}
            {renderRegimenSection("Completed", getFilteredRegimens().completed)}
            {renderRegimenSection(
              "Not Started",
              getFilteredRegimens().notStarted
            )}
          </ContentContainer>
        </ScrollView>
      </View>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingTop: 0,
  },
  greeting: {
    fontSize: 20,
    fontWeight: "normal",
    color: colors.primary,
    marginBottom: 0,
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#E0E0E0",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  filterWrapper: {
    marginBottom: 24,
    backgroundColor: "#FFFFFF",
    paddingVertical: 8,
  },
  filterScroll: {
    paddingLeft: 20,
  },
  filterContainer: {
    paddingRight: 20,
    flexDirection: "row",
  },
  filterButton: {
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: "#F0F0F0",
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  filterButtonActive: {
    backgroundColor: colors.primaryButtonGradient.start,
    borderColor: colors.primary,
  },
  filterText: {
    color: "#6B6B6B",
    fontFamily: fonts.dmSans.regular,
    fontWeight: "400",
  },
  filterTextActive: {
    color: colors.primary,
    fontFamily: fonts.dmSans.medium,
    fontWeight: "500",
  },
  section: {
    marginBottom: 24,
  },
  regimenCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E0E0E0",
  },
  regimenHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  durationContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  durationText: {
    flexDirection: "row",
    alignItems: "center",
    color: "#6B6B6B",
    fontSize: 12,
    marginBottom: 0,
  },
  progressText: {
    color: colors.primary,
    fontWeight: "600",
    marginBottom: 0,
  },
  exerciseList: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  exerciseItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
    marginBottom: 8,
  },
  exerciseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.borderGradient.start,
    marginRight: 8,
  },
  exerciseDotCompleted: {
    backgroundColor: colors.primary,
  },
  exerciseNamePending: {
    color: colors.tertiary,
  },
  regimenHeaderText: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterItem: {
    marginRight: 12,
  },
});

export default RegimenTab;
