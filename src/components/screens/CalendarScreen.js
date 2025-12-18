/* eslint-disable prettier/prettier */
import React, { useState, useEffect, useMemo } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import GradientLayout from "../layouts/GradientLayout";
import ScreenHeader from "../ui-molecules/ScreenHeader";
import BottomSheet from "../ui-molecules/BottomSheet";
import AppointmentDetailsSheet from "../ui-molecules/AppointmentDetailsSheet";
import { H3Text, BodyText, SmallText } from "../ui-atoms/Typography";
import { colors } from "../../theme/colors";
import { fonts } from "../../theme/fonts";
import { twStyles } from "../../theme/utils";
import { getAllAppointments } from "../../utils/network";
import { AppointmentStatus } from "../../generated/graphql";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Time slots for the calendar (8 AM to 8 PM)
const TIME_SLOTS = [
  "06:00",
  "07:00",
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
];

// Status colors for appointments
const STATUS_COLORS = {
  [AppointmentStatus.Booked]: "#DEF1F7",
  [AppointmentStatus.TokenPaid]: "#DEF1F7",
  [AppointmentStatus.InvoiceGenerated]: "#DEF1F7",
  [AppointmentStatus.Cancelled]: "#F7E6DE",
  [AppointmentStatus.Paid]: "#E8F5E9",
  [AppointmentStatus.Visited]: "#E8F5E9",
};

// View mode toggle button
const ViewModeToggle = ({ viewMode, onToggle }) => (
  <View style={styles.toggleContainer}>
    <TouchableOpacity
      style={[
        styles.toggleButton,
        viewMode === "week" && styles.toggleButtonActive,
      ]}
      onPress={() => onToggle("week")}
    >
      <SmallText
        style={[
          styles.toggleText,
          viewMode === "week" && styles.toggleTextActive,
        ]}
      >
        Week
      </SmallText>
    </TouchableOpacity>
    <TouchableOpacity
      style={[
        styles.toggleButton,
        viewMode === "day" && styles.toggleButtonActive,
      ]}
      onPress={() => onToggle("day")}
    >
      <SmallText
        style={[
          styles.toggleText,
          viewMode === "day" && styles.toggleTextActive,
        ]}
      >
        Day
      </SmallText>
    </TouchableOpacity>
  </View>
);

// Date navigation header
const DateNavigationHeader = ({
  currentDate,
  viewMode,
  onPrevious,
  onNext,
  onToday,
}) => {
  const getDateRange = () => {
    if (viewMode === "day") {
      return currentDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      });
    }

    // For week view, show the range
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);

    const startMonth = startOfWeek.toLocaleDateString("en-US", {
      month: "short",
    });
    const endMonth = endOfWeek.toLocaleDateString("en-US", { month: "short" });
    const startDay = startOfWeek.getDate();
    const endDay = endOfWeek.getDate();

    if (startMonth === endMonth) {
      return `${startMonth} ${startDay} - ${endDay}`;
    }
    return `${startMonth} ${startDay} - ${endMonth} ${endDay}`;
  };

  return (
    <View style={styles.dateNavContainer}>
      <TouchableOpacity onPress={onPrevious} style={styles.navButton}>
        <Ionicons name="chevron-back" size={20} color={colors.primary} />
      </TouchableOpacity>

      <TouchableOpacity onPress={onToday} style={styles.dateDisplay}>
        <BodyText style={styles.dateText}>{getDateRange()}</BodyText>
      </TouchableOpacity>

      <TouchableOpacity onPress={onNext} style={styles.navButton}>
        <Ionicons name="chevron-forward" size={20} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );
};

// Single appointment block
const AppointmentBlock = ({ event, onPress, compact = false }) => {
  const appointment = event.appointment;
  const startTime = new Date(event.startTime);
  const formattedTime = startTime.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  const treatmentName = appointment?.treatment?.name || "Appointment";
  const consultantName = appointment?.consultant?.profileData
    ? `${appointment.consultant.profileData.firstName || ""} ${appointment.consultant.profileData.lastName || ""}`.trim()
    : "";

  const bgColor = STATUS_COLORS[appointment?.status] || "#FFFFFF";
  const isCancelled = appointment?.status === AppointmentStatus.Cancelled;

  return (
    <TouchableOpacity
      style={[
        styles.appointmentBlock,
        { backgroundColor: bgColor },
        compact && styles.appointmentBlockCompact,
      ]}
      onPress={() => onPress(event)}
    >
      <View style={styles.appointmentContent}>
        <SmallText
          style={[
            styles.appointmentTitle,
            isCancelled && styles.appointmentTitleCancelled,
          ]}
          numberOfLines={1}
        >
          {treatmentName}
        </SmallText>
        {!compact && consultantName ? (
          <SmallText style={styles.appointmentConsultant} numberOfLines={1}>
            {consultantName}
          </SmallText>
        ) : null}
        <SmallText style={styles.appointmentTime}>{formattedTime}</SmallText>
      </View>
      {isCancelled && (
        <View style={styles.cancelledBadge}>
          <SmallText style={styles.cancelledText}>Cancelled</SmallText>
        </View>
      )}
    </TouchableOpacity>
  );
};

// Day view component
const DayView = ({ currentDate, appointments, onAppointmentPress }) => {
  const dayAppointments = useMemo(() => {
    return appointments.filter((event) => {
      const eventDate = new Date(event.startTime);
      return (
        eventDate.getDate() === currentDate.getDate() &&
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear()
      );
    });
  }, [appointments, currentDate]);

  const getAppointmentsForSlot = (time) => {
    const [hours] = time.split(":").map(Number);
    return dayAppointments.filter((event) => {
      const eventDate = new Date(event.startTime);
      return eventDate.getHours() === hours;
    });
  };

  return (
    <ScrollView
      style={styles.dayViewContainer}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled
    >
      {TIME_SLOTS.map((time) => {
        const slotAppointments = getAppointmentsForSlot(time);
        const [hours] = time.split(":").map(Number);
        const displayTime = new Date(2024, 0, 1, hours).toLocaleTimeString(
          "en-US",
          {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
          }
        );

        return (
          <View key={time} style={styles.timeSlotRow}>
            <View style={styles.timeColumn}>
              <SmallText style={styles.timeLabel} numberOfLines={1}>
                {displayTime}
              </SmallText>
            </View>
            <View style={styles.appointmentColumn}>
              {slotAppointments.length > 0 ? (
                slotAppointments.map((event) => (
                  <AppointmentBlock
                    key={event._id}
                    event={event}
                    onPress={onAppointmentPress}
                  />
                ))
              ) : (
                <View style={styles.emptySlot} />
              )}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
};

// Week view component
const WeekView = ({ currentDate, appointments, onAppointmentPress }) => {
  const weekDays = useMemo(() => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek);
      date.setDate(startOfWeek.getDate() + i);
      return {
        date,
        dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
        dayNum: date.getDate(),
        isToday: date.toDateString() === new Date().toDateString(),
      };
    });
  }, [currentDate]);

  const getAppointmentsForDayAndSlot = (day, time) => {
    const [hours] = time.split(":").map(Number);
    return appointments.filter((event) => {
      const eventDate = new Date(event.startTime);
      return (
        eventDate.getDate() === day.date.getDate() &&
        eventDate.getMonth() === day.date.getMonth() &&
        eventDate.getFullYear() === day.date.getFullYear() &&
        eventDate.getHours() === hours
      );
    });
  };

  // Calculate column width: screen width - container padding (40) - time column (50) - borders (7 columns * 1px)
  return (
    <View style={styles.weekViewContainer}>
      {/* Week header */}
      <View style={styles.weekHeader}>
        <View style={styles.timeColumnHeader} />
        {weekDays.map((day) => (
          <View
            key={day.dayName}
            style={[
              styles.dayHeaderCell,
              styles.dayHeaderCellFlex,
              day.isToday && styles.todayHeader,
            ]}
          >
            <SmallText
              style={[styles.dayName, day.isToday && styles.todayText]}
            >
              {day.dayName}
            </SmallText>
            <SmallText style={[styles.dayNum, day.isToday && styles.todayText]}>
              {day.dayNum}
            </SmallText>
          </View>
        ))}
      </View>

      {/* Time slots */}
      <ScrollView
        style={styles.weekBody}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {TIME_SLOTS.map((time) => {
          const [hours] = time.split(":").map(Number);
          const displayTime = new Date(2024, 0, 1, hours).toLocaleTimeString(
            "en-US",
            {
              hour: "numeric",
              hour12: true,
            }
          );

          return (
            <View key={time} style={styles.weekTimeRow}>
              <View style={styles.timeColumnWeek}>
                <SmallText style={styles.timeLabelWeek}>
                  {displayTime}
                </SmallText>
              </View>
              {weekDays.map((day) => {
                const slotAppointments = getAppointmentsForDayAndSlot(
                  day,
                  time
                );
                return (
                  <View
                    key={`${day.dayName}-${time}`}
                    style={[styles.weekCell, styles.weekCellFlex]}
                  >
                    {slotAppointments.map((event) => (
                      <AppointmentBlock
                        key={event._id}
                        event={event}
                        onPress={onAppointmentPress}
                        compact
                      />
                    ))}
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
};

// Upcoming/Past appointments list
const AppointmentsList = ({
  title,
  appointments,
  onAppointmentPress,
  emptyMessage,
}) => {
  if (appointments.length === 0) {
    return (
      <View style={styles.listSection}>
        <H3Text style={styles.listTitle}>{title}</H3Text>
        <View style={styles.emptyList}>
          <SmallText style={styles.emptyText}>{emptyMessage}</SmallText>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.listSection}>
      <H3Text style={styles.listTitle}>{title}</H3Text>
      {appointments.slice(0, 5).map((event) => (
        <AppointmentBlock
          key={event._id}
          event={event}
          onPress={onAppointmentPress}
        />
      ))}
    </View>
  );
};

// Main Calendar Screen
const CalendarScreen = ({ navigation }) => {
  const [viewMode, setViewMode] = useState("week");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [userData, setUserData] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [isDetailsSheetVisible, setDetailsSheetVisible] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    if (userData?.user?._id) {
      loadAppointments();
    }
  }, [userData]);

  const loadUserData = async () => {
    try {
      const userDataString = await AsyncStorage.getItem("userData");
      if (userDataString) {
        const data = JSON.parse(userDataString);
        setUserData(data);
      }
    } catch (error) {
      console.log("Error loading user data:", error);
    }
  };

  const loadAppointments = async () => {
    try {
      setLoading(true);
      // Use 'a' as search parameter to avoid fetching appointments with null status
      // This is a workaround for backend data issues (same approach as TimelineTab)
      const response = await getAllAppointments(userData.user._id, "a");
      if (response?.events?.data) {
        // Filter out any events without valid appointment data and sort by date
        const validEvents = response.events.data.filter(
          (event) => event?.appointment && event?.appointment?.status
        );
        const sortedEvents = [...validEvents].sort((a, b) => {
          return new Date(a.startTime) - new Date(b.startTime);
        });
        setEvents(sortedEvents);
      } else {
        setEvents([]);
      }
    } catch (error) {
      console.log("Error loading appointments:", error);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevious = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "week") {
      newDate.setDate(currentDate.getDate() - 7);
    } else {
      newDate.setDate(currentDate.getDate() - 1);
    }
    setCurrentDate(newDate);
  };

  const handleNext = () => {
    const newDate = new Date(currentDate);
    if (viewMode === "week") {
      newDate.setDate(currentDate.getDate() + 7);
    } else {
      newDate.setDate(currentDate.getDate() + 1);
    }
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  const handleAppointmentPress = (event) => {
    setSelectedAppointment(event);
    setDetailsSheetVisible(true);
  };

  const handleCloseDetailsSheet = () => {
    setDetailsSheetVisible(false);
    setSelectedAppointment(null);
  };

  // Separate upcoming and past appointments
  const { upcomingAppointments, pastAppointments } = useMemo(() => {
    const now = new Date();
    const upcoming = events.filter((event) => {
      const eventDate = new Date(event.startTime);
      return (
        eventDate >= now &&
        event.appointment?.status !== AppointmentStatus.Cancelled
      );
    });
    const past = events
      .filter((event) => {
        const eventDate = new Date(event.startTime);
        return (
          eventDate < now ||
          event.appointment?.status === AppointmentStatus.Cancelled
        );
      })
      .reverse(); // Most recent first

    return { upcomingAppointments: upcoming, pastAppointments: past };
  }, [events]);

  return (
    <GradientLayout>
      <View style={twStyles.container}>
        <ScreenHeader title="My Calendar" />

        {loading ? (
          <View style={[twStyles.center, twStyles["flex-1"]]}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : (
          <ScrollView
            style={[twStyles["flex-1"], twStyles["px-20"]]}
            showsVerticalScrollIndicator={false}
            nestedScrollEnabled
          >
            {/* View Mode Toggle */}
            <ViewModeToggle viewMode={viewMode} onToggle={setViewMode} />

            {/* Date Navigation */}
            <DateNavigationHeader
              currentDate={currentDate}
              viewMode={viewMode}
              onPrevious={handlePrevious}
              onNext={handleNext}
              onToday={handleToday}
            />

            {/* Calendar View */}
            <View style={styles.calendarContainer}>
              {viewMode === "day" ? (
                <DayView
                  currentDate={currentDate}
                  appointments={events}
                  onAppointmentPress={handleAppointmentPress}
                />
              ) : (
                <WeekView
                  currentDate={currentDate}
                  appointments={events}
                  onAppointmentPress={handleAppointmentPress}
                />
              )}
            </View>

            {/* Upcoming Appointments */}
            <AppointmentsList
              title="Upcoming Appointments"
              appointments={upcomingAppointments}
              onAppointmentPress={handleAppointmentPress}
              emptyMessage="No upcoming appointments"
            />

            {/* Past Appointments */}
            <AppointmentsList
              title="Past Appointments"
              appointments={pastAppointments}
              onAppointmentPress={handleAppointmentPress}
              emptyMessage="No past appointments"
            />

            <View style={{ height: 40 }} />
          </ScrollView>
        )}
      </View>

      <BottomSheet
        isVisible={isDetailsSheetVisible}
        onClose={handleCloseDetailsSheet}
      >
        {selectedAppointment && (
          <AppointmentDetailsSheet
            event={selectedAppointment}
            onClose={handleCloseDetailsSheet}
          />
        )}
      </BottomSheet>
    </GradientLayout>
  );
};

const styles = StyleSheet.create({
  // Toggle styles
  toggleContainer: {
    flexDirection: "row",
    backgroundColor: colors.disabled,
    borderRadius: 8,
    padding: 4,
    marginBottom: 16,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: "center",
  },
  toggleButtonActive: {
    backgroundColor: colors.white,
  },
  toggleText: {
    color: colors.tertiary,
    fontFamily: fonts.dmSans.medium,
    fontSize: 14,
    marginBottom: 0,
  },
  toggleTextActive: {
    color: colors.primary,
    fontFamily: fonts.dmSans.semi,
  },

  // Date navigation styles
  dateNavContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    padding: 8,
  },
  navButton: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: colors.disabled,
    justifyContent: "center",
    alignItems: "center",
  },
  dateDisplay: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 16,
  },
  dateText: {
    color: colors.primary,
    fontFamily: fonts.dmSans.medium,
    fontSize: 14,
    marginBottom: 0,
  },

  // Calendar container
  calendarContainer: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
    marginBottom: 24,
    overflow: "hidden",
  },

  // Day view styles
  dayViewContainer: {
    maxHeight: 400,
  },
  timeSlotRow: {
    flexDirection: "row",
    minHeight: 60,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGradient.start,
  },
  timeColumn: {
    width: 75,
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderRightColor: colors.borderGradient.start,
    justifyContent: "flex-start",
  },
  timeLabel: {
    color: colors.tertiary,
    fontSize: 11,
    marginBottom: 0,
  },
  appointmentColumn: {
    flex: 1,
    padding: 4,
  },
  emptySlot: {
    height: 50,
  },

  // Week view styles
  weekViewContainer: {
    maxHeight: 400,
  },
  weekHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGradient.start,
    backgroundColor: colors.disabled,
  },
  timeColumnHeader: {
    width: 50,
  },
  dayHeaderCell: {
    paddingVertical: 8,
    alignItems: "center",
    borderLeftWidth: 1,
    borderLeftColor: colors.borderGradient.start,
  },
  dayHeaderCellFlex: {
    flex: 1,
  },
  todayHeader: {
    backgroundColor: colors.info,
  },
  dayName: {
    color: colors.tertiary,
    fontSize: 10,
    marginBottom: 2,
  },
  dayNum: {
    color: colors.primary,
    fontSize: 12,
    fontFamily: fonts.dmSans.semi,
    marginBottom: 0,
  },
  todayText: {
    color: colors.primary,
  },
  weekBody: {
    maxHeight: 350,
  },
  weekTimeRow: {
    flexDirection: "row",
    minHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderGradient.start,
  },
  timeColumnWeek: {
    width: 50,
    paddingVertical: 4,
    paddingHorizontal: 4,
    justifyContent: "flex-start",
    borderRightWidth: 1,
    borderRightColor: colors.borderGradient.start,
  },
  timeLabelWeek: {
    color: colors.tertiary,
    fontSize: 9,
    marginBottom: 0,
  },
  weekCell: {
    padding: 2,
    borderLeftWidth: 1,
    borderLeftColor: colors.borderGradient.start,
    minHeight: 50,
  },
  weekCellFlex: {
    flex: 1,
  },

  // Appointment block styles
  appointmentBlock: {
    borderRadius: 8,
    padding: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
  },
  appointmentBlockCompact: {
    padding: 4,
  },
  appointmentContent: {
    flex: 1,
  },
  appointmentTitle: {
    color: colors.primary,
    fontFamily: fonts.dmSans.semi,
    fontSize: 12,
    marginBottom: 2,
  },
  appointmentTitleCancelled: {
    textDecorationLine: "line-through",
    color: colors.tertiary,
  },
  appointmentConsultant: {
    color: colors.tertiary,
    fontSize: 10,
    marginBottom: 2,
  },
  appointmentTime: {
    color: colors.tertiary,
    fontSize: 10,
    marginBottom: 0,
  },
  cancelledBadge: {
    backgroundColor: colors.dangerBG,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  cancelledText: {
    color: colors.danger,
    fontSize: 9,
    fontFamily: fonts.dmSans.medium,
    marginBottom: 0,
  },

  // List styles
  listSection: {
    marginBottom: 20,
  },
  listTitle: {
    fontSize: 16,
    marginBottom: 12,
    color: colors.primary,
  },
  emptyList: {
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.borderGradient.start,
  },
  emptyText: {
    color: colors.tertiary,
    fontSize: 14,
    marginBottom: 0,
  },
});

export default CalendarScreen;
