import React, { useEffect, useState } from "react";
import { View, ScrollView, Alert, Modal, TouchableOpacity } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ContentContainer } from "../ui-atoms/Card";
import { H3Text, SmallText, BodyText } from "../ui-atoms/Typography";
import { PrimaryButton } from "../ui-atoms/Buttons";
import GradientLayout from "../layouts/GradientLayout";
import ScreenHeader from "../ui-molecules/ScreenHeader";
import { SessionDetailsSelector } from "../ui-molecules/SessionDetailsSelector";
import { VisitDetailsSelector } from "../ui-molecules/VisitDetailsSelector";
import { twStyles } from "../../theme/utils";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";
import { executeQuery } from "../../utils/network";
import { CENTERS_QUERY, GET_ONLINE_SERVICES, GET_APPOINTMENTS_SAFE } from "../../utils/queries";
import ServiceSelectionModal from "./OnlineBooking/ServiceSelectionModal";

const CONSULTANT_TYPES = [
  { id: "physiotherapist", label: "Physiotherapist", value: "Physiotherapist" },
  { id: "snc_coach", label: "S&C Coach", value: "SNC_Coach" },
];

const VideoConsultationScreen = ({ navigation }) => {
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [centers, setCenters] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [loadingCenters, setLoadingCenters] = useState(false);
  const [showCenterModal, setShowCenterModal] = useState(false);
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedConsultantType, setSelectedConsultantType] = useState("Physiotherapist");
  const [loadingServices, setLoadingServices] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [isNewUser, setIsNewUser] = useState(true);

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
          // Load services for the default center
          loadServices(onlineCenters[0]._id);
        }
      } catch (error) {
        console.error("Error loading centers for video consultation:", error);
      } finally {
        setLoadingCenters(false);
      }
    };

    loadCenters();
  }, []);

  useEffect(() => {
    checkIfNewUser();
  }, []);

  useEffect(() => {
    if (selectedCenter) {
      loadServices(selectedCenter._id);
    }
  }, [selectedCenter]);

  const checkIfNewUser = async () => {
    try {
      const storedType = await AsyncStorage.getItem("booking-user-type");
      if (storedType === "repeat") {
        setIsNewUser(false);
        return;
      }
      if (storedType === "new") {
        setIsNewUser(true);
        return;
      }
    } catch (storageError) {
      console.log("Error reading booking-user-type from AsyncStorage:", storageError);
    }

    try {
      const userDataString = await AsyncStorage.getItem("userData");
      if (!userDataString) {
        setIsNewUser(true);
        return;
      }

      const userData = JSON.parse(userDataString);
      const patientId = userData?.user?._id;

      if (!patientId) {
        setIsNewUser(true);
        return;
      }

      const currentDate = new Date();
      const startDate = new Date(
        currentDate.getFullYear() - 20,
        currentDate.getMonth(),
        currentDate.getDate()
      );
      const endDate = new Date(
        currentDate.getFullYear() + 20,
        currentDate.getMonth(),
        currentDate.getDate()
      );

      const payload = {
        filter: {
          startDate: startDate.getTime(),
          endDate: endDate.getTime(),
          eventType: "APPOINTMENT",
          attendees: [patientId],
        },
        pagination: {
          limit: 1,
        },
      };

      const data = await executeQuery(GET_APPOINTMENTS_SAFE, payload, { isPublicQuery: true });
      const hasAppointments = data?.events?.data && data.events.data.length > 0;
      setIsNewUser(!hasAppointments);
    } catch (err) {
      console.error("Error checking user status:", err);
      setIsNewUser(true);
    }
  };

  const loadServices = async (centerId) => {
    try {
      setLoadingServices(true);
      let variables = { centerId: null };

      if (centerId) {
        variables = { centerId: [centerId] };
      } else {
        try {
          const storedCenterId = await AsyncStorage.getItem("centerId");
          if (storedCenterId) {
            variables = { centerId: [storedCenterId] };
          }
        } catch (storageError) {
          console.log("Error reading centerId from AsyncStorage, using null:", storageError);
        }
      }

      const data = await executeQuery(GET_ONLINE_SERVICES, variables);
      if (data?.services) {
        const onlineServices = data.services.filter(
          (service) =>
            service.allowOnlineBooking === true &&
            service.allowOnlineDelivery === true &&
            service.isPrePaid !== true
        );
        setServices(onlineServices);
      } else {
        setServices([]);
      }
    } catch (err) {
      console.error("Error loading services for video consultation:", err);
      setServices([]);
    } finally {
      setLoadingServices(false);
    }
  };

  const handleConsultantTypePress = (type) => {
    setSelectedConsultantType(type.value);
    setSelectedService(null);
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
  };

  const handleConfirmBooking = async () => {
    if (!selectedCenter) {
      Alert.alert("Error", "Please select a location");
      return;
    }

    if (!selectedTime || !selectedDate) {
      Alert.alert("Error", "Please select date and time");
      return;
    }

    if (!selectedService) {
      Alert.alert("Error", "Please select a service");
      return;
    }

    try {
      setIsSubmitting(true);
      // TODO: Implement video consultation booking logic
      console.log("Booking confirmed:", {
        center: selectedCenter,
        date: selectedDate,
        time: selectedTime,
        service: selectedService,
      });
      navigation.navigate("BookingConfirmation", {
        sessionType: "video",
        date: selectedDate,
        time: selectedTime,
        centerId: selectedCenter?._id,
        serviceId: selectedService?._id,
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

          <View style={[twStyles["px-20"], twStyles["mt-32"]]}>
            <H3Text style={{ marginBottom: 8, fontFamily: fonts.dmSans.bold }}>
              Consultant Type
            </H3Text>
            <SmallText style={{ color: colors.tertiary, marginBottom: 12 }}>
              Select the type of consultant you need
            </SmallText>
            <View
              style={{
                flexDirection: "row",
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                padding: 4,
                borderWidth: 1,
                borderColor: "#E5E7EB",
              }}
            >
              {CONSULTANT_TYPES.filter((type) => {
                if (isNewUser) {
                  return type.value === "Physiotherapist";
                }
                return true;
              }).map((type) => {
                const isSelected = selectedConsultantType === type.value;
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={{
                      flex: 1,
                      paddingVertical: 10,
                      paddingHorizontal: 16,
                      borderRadius: 10,
                      alignItems: "center",
                      backgroundColor: isSelected ? "#DDFE71" : "transparent",
                    }}
                    activeOpacity={0.7}
                    onPress={() => handleConsultantTypePress(type)}
                  >
                    <BodyText
                      style={{
                        fontSize: 12,
                        fontWeight: "600",
                        color: isSelected ? colors.primary : colors.secondary,
                      }}
                    >
                      {type.label}
                    </BodyText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={[twStyles["px-20"], twStyles["mt-32"]]}>
            <H3Text style={{ marginBottom: 8, fontFamily: fonts.dmSans.bold }}>Service</H3Text>
            <SmallText style={{ color: colors.tertiary, marginBottom: 12 }}>
              Choose the service you need
            </SmallText>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={() => {
                if (!loadingServices && services.length > 0) {
                  setShowServiceModal(true);
                }
              }}
              style={{
                backgroundColor: "#FFFFFF",
                borderRadius: 12,
                borderWidth: 2,
                borderColor: selectedService ? "#DDFE71" : "#E5E7EB",
                padding: 16,
                opacity: loadingServices || services.length === 0 ? 0.6 : 1,
              }}
              disabled={loadingServices || services.length === 0}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flex: 1, marginRight: 8 }}>
                  {selectedService ? (
                    <>
                      <BodyText
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: colors.primary,
                          marginBottom: 2,
                        }}
                      >
                        {selectedService.name}
                      </BodyText>
                      <SmallText style={{ color: colors.secondary }}>
                        {selectedService.duration} minutes • ₹{selectedService.price || 0}
                      </SmallText>
                    </>
                  ) : (
                    <BodyText style={{ fontSize: 16, color: colors.secondary }}>
                      {loadingServices
                        ? "Loading services..."
                        : services.length === 0
                        ? "No services available"
                        : "Select a service"}
                    </BodyText>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          </View>

          <View style={[twStyles['mt-32']]}>
            <VisitDetailsSelector
              onDateSelect={setSelectedDate}
              selectedTime={selectedTime}
              onTimeSelect={setSelectedTime}
              title="Date & Time"
              selectedCenterId={selectedCenter?._id || null}
              deliveryMode="ONLINE"
              designation={selectedConsultantType}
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
          disabled={!selectedTime || !selectedDate || !selectedService || isSubmitting}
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

      <ServiceSelectionModal
        visible={showServiceModal}
        onClose={() => setShowServiceModal(false)}
        services={services}
        selectedService={selectedService}
        onSelectService={handleServiceSelect}
        designation={selectedConsultantType}
        isNewUser={isNewUser}
      />
    </GradientLayout>
  );
};

export default VideoConsultationScreen;
