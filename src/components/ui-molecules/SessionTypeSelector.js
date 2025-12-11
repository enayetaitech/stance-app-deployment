import React from "react";
import { View, Image, TouchableOpacity, StyleSheet } from "react-native";
import { BodyText, H3Text } from "../ui-atoms/Typography";
import { Card } from "../ui-atoms/Card";
import { twStyles } from "../../theme/utils";
import { colors } from "../../theme/colors";
import { DOCTOR_IMAGE, ONLINE_APPOINTMENT_IMAGE } from "../../utils/constants";

const SessionTypeOption = ({ title, imageUrl, selected, onPress, isLast }) => {
  return (
    <TouchableOpacity
      style={[
        twStyles["flex-1"],
        styles.sessionOption,
        isLast && styles.sessionOptionLast,
      ]}
      onPress={onPress}
    >
      <View style={styles.imageWrapper}>
        <Image source={{ uri: imageUrl }} style={styles.image} />
      </View>
      <View style={[twStyles.row, twStyles["mt-10"]]}>
        <View
          style={[
            twStyles.center,
            {
              width: 16,
              height: 16,
              borderRadius: 8,
              borderWidth: 1,
              borderColor: colors.primary,
              marginRight: 8,
            },
          ]}
        >
          {selected && (
            <View
              style={{
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: colors.info,
              }}
            />
          )}
        </View>
        <BodyText>{title}</BodyText>
      </View>
    </TouchableOpacity>
  );
};

export const SessionTypeSelector = ({ sessionType, onSessionTypeChange }) => {
  return (
    <View>
      <H3Text style={[twStyles["mb-10"]]}>Session type</H3Text>
      <Card>
        <View style={[twStyles.row, twStyles["space-between"]]}>
          <SessionTypeOption
            title="In Person"
            imageUrl={DOCTOR_IMAGE}
            selected={sessionType === "in-person"}
            onPress={() => onSessionTypeChange("in-person")}
          />
          <SessionTypeOption
            title="Online"
            imageUrl={ONLINE_APPOINTMENT_IMAGE}
            selected={sessionType === "online"}
            onPress={() => onSessionTypeChange("online")}
            isLast
          />
        </View>
      </Card>
    </View>
  );
};

const styles = StyleSheet.create({
  sessionOption: {
    marginRight: 12,
  },
  sessionOptionLast: {
    marginRight: 0,
  },
  imageWrapper: {
    height: 100,
    width: "100%",
    overflow: "hidden",
  },
  image: {
    height: 100,
    width: "100%",
    resizeMode: "cover",
    borderRadius: 12,
  },
});
