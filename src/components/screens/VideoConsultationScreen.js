import React, { useEffect, useState } from "react";
import { View, ScrollView, Alert, Modal, TouchableOpacity } from "react-native";
import { ContentContainer } from "../ui-atoms/Card";
import { H3Text, SmallText } from "../ui-atoms/Typography";
import { PrimaryButton } from "../ui-atoms/Buttons";
import GradientLayout from "../layouts/GradientLayout";
import ScreenHeader from "../ui-molecules/ScreenHeader";
import { SessionDetailsSelector } from "../ui-molecules/SessionDetailsSelector";
import { VisitDetailsSelector } from "../ui-molecules/VisitDetailsSelector";
import { twStyles } from "../../theme/utils";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";
import { executeQuery } from "../../utils/network";
import { CENTERS_QUERY } from "../../utils/queries";

const VideoConsultationScreen = ({ navigation }) => {
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [centers, setCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [loadingCenters, setLoadingCenters] = useState(false);
  const [showCenterModal, setShowCenterModal] = useState(false);

  useEffect(() => {
    const loadCenters = async () => {
      try {
        setLoadingCenters(true);
        const data = await executeQuery(CENTERS_QUERY, {});
        const allCenters = data.centers || [];
        const onlineCenters = allCenters.filter((c) => c.isOnline === true);
        setCenters(onlineCenters);
        if (onlineCenters.length > 0) {
          setSelectedCenter(onlineCenters[0]);
        }
      } catch (error) {
        console.error("Error loading centers for video consultation:", error);
      } finally {
        setLoadingCenters(false);
      }
    };

    loadCenters();
  }, []);

  const handleConfirmBooking = async () => {
    if (!selectedCenter) {
      Alert.alert("Error", "Please select a location");
      return;
    }

    if (!selectedTime || !selectedDate) {
      Alert.alert("Error", "Please select date and time");
      return;
    }

    try {
      setIsSubmitting(true);
      // TODO: Implement video consultation booking logic
      console.log("Booking confirmed:", {
        center: selectedCenter,
        date: selectedDate,
        time: selectedTime,
      });
      navigation.navigate("BookingConfirmation", {
        sessionType: "video",
        date: selectedDate,
        time: selectedTime,
        centerId: selectedCenter?._id,
      });
    } catch (error) {
      console.error("Error creating appointment:", error);
      Alert.alert("Error", error.message || "Failed to create appointment");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Video Consultation" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={twStyles.container}>
          <View style={[twStyles['px-20'], twStyles['mt-32']]}>
            <SessionDetailsSelector
              location={
                loadingCenters
                  ? "Loading locations..."
                  : selectedCenter?.name || "Select Location"
              }
              onLocationPress={() => {
                if (!centers || centers.length === 0 || loadingCenters) {
                  return;
                }
                setShowCenterModal(true);
              }}
            />
          </View>

          <View style={[twStyles['mt-32']]}>
            <VisitDetailsSelector
              onDateSelect={setSelectedDate}
              selectedTime={selectedTime}
              onTimeSelect={setSelectedTime}
              title="Date & Time"
              selectedCenterId={selectedCenter?._id || null}
              deliveryMode="ONLINE"
            />
          </View>
        </View>
      </ScrollView>

      <View
        style={[
          twStyles["px-16"],
          {
            backgroundColor: "#FFFFFF",
            paddingVertical: 8,
            borderTopWidth: 1,
            borderTopColor: "#E0E0E0",
          },
        ]}
      >
        <PrimaryButton
          title={
            isSubmitting ? "Creating Appointment..." : "Proceed to Confirm"
          }
          onPress={handleConfirmBooking}
          disabled={!selectedTime || !selectedDate || isSubmitting}
        />
      </View>

      <Modal
        visible={showCenterModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCenterModal(false)}
      >
        <TouchableOpacity
          activeOpacity={1}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.3)",
            justifyContent: "flex-end",
          }}
          onPress={() => setShowCenterModal(false)}
        >
          <View
            style={{
              backgroundColor: "#FFFFFF",
              paddingVertical: 16,
              paddingHorizontal: 20,
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              maxHeight: "60%",
            }}
          >
            <H3Text style={{ marginBottom: 12 }}>
              Select preferred location
            </H3Text>
            <ScrollView>
              {centers.map((center) => (
                <TouchableOpacity
                  key={center._id}
                  onPress={() => {
                    setSelectedCenter(center);
                    setShowCenterModal(false);
                  }}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: 1,
                    borderBottomColor: "#EEEEEE",
                  }}
                >
                  <H3Text style={{ fontSize: 14 }}>{center.name}</H3Text>
                  {center.address && (
                    <SmallText style={{ color: colors.tertiary, marginTop: 2 }}>
                      {center.address.street}, {center.address.city}
                    </SmallText>
                  )}
                </TouchableOpacity>
              ))}

              {centers.length === 0 && !loadingCenters && (
                <SmallText style={{ color: colors.tertiary }}>
                  No online centers available.
                </SmallText>
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>
    </GradientLayout>
  );
};

export default VideoConsultationScreen;
