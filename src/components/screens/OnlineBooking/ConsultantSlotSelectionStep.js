import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';
import { executeQuery } from '../../../utils/network';
import { GET_APPOINTMENTS_SAFE } from '../../../utils/queries';
import { useAvailability } from '../../../hooks/useAvailability';
import ConsultantSelectionModal from './ConsultantSelectionModal';

const ConsultantSlotSelectionStep = ({ service, designation, organizationId, patientId, onSlotSelect }) => {
  const [availableDates, setAvailableDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [currentSelectedDate, setCurrentSelectedDate] = useState(null);
  const [allTimeSlots, setAllTimeSlots] = useState([]); // All slots from API
  const [timeSlots, setTimeSlots] = useState([]); // Filtered slots to display
  const [selectedTimeSlot, setSelectedTimeSlot] = useState(null);
  const [patientAppointments, setPatientAppointments] = useState([]);
  const dateScrollRef = useRef(null);

  // Consultant selection state
  const [availableConsultants, setAvailableConsultants] = useState([]);
  const [selectedConsultant, setSelectedConsultant] = useState(null); // null = Any available
  const [showConsultantModal, setShowConsultantModal] = useState(false);

  const startOfDay = useMemo(() => {
    if (!currentSelectedDate) return new Date();
    const start = new Date(currentSelectedDate);
    start.setHours(0, 0, 0, 0);
    return start;
  }, [currentSelectedDate]);

  const endOfDay = useMemo(() => {
    if (!currentSelectedDate) return new Date();
    const end = new Date(currentSelectedDate);
    end.setHours(23, 59, 59, 999);
    return end;
  }, [currentSelectedDate]);

  const { consultants: availabilityConsultants, loading, error } = useAvailability({
    organizationId,
    startDate: startOfDay,
    endDate: endOfDay,
    serviceDuration: service?.duration,
    designation: designation || 'Physiotherapist',
    enabled: !!currentSelectedDate && !!service,
  });

  useEffect(() => {
    const dates = generateNext14Days();
    setAvailableDates(dates);
    if (dates.length > 0) {
      const firstDate = dates[0];
      const dateKey = `${firstDate.day}, ${firstDate.date} ${firstDate.month}`;
      setSelectedDate(dateKey);
      setCurrentSelectedDate(firstDate.fullDate);
    }
  }, []);

  // Process slots when availability data or patient appointments change
  useEffect(() => {
    if (!currentSelectedDate || loading) return;

    const processedSlots = processSlots(availabilityConsultants, patientAppointments);
    setAllTimeSlots(processedSlots);

    // Update date slot count badge
    setAvailableDates((prev) =>
      prev.map((d) => {
        if (d.fullDate.toDateString() === currentSelectedDate.toDateString()) {
          return { ...d, slots: processedSlots.length };
        }
        return d;
      }),
    );

    // Extract unique consultants for the dropdown
    const uniqueConsultants = availabilityConsultants.map((c) => ({
      consultantId: c.consultantId,
      consultantName: c.consultantName,
      designation: c.designation || designation || 'Physiotherapist',
    }));
    setAvailableConsultants(uniqueConsultants);
  }, [availabilityConsultants, patientAppointments, loading, currentSelectedDate]);

  // Fetch patient's existing appointments when date changes (to filter double-bookings)
  useEffect(() => {
    if (!currentSelectedDate || !patientId) return;

    const fetchPatientAppointments = async () => {
      try {
        const start = new Date(currentSelectedDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(currentSelectedDate);
        end.setHours(23, 59, 59, 999);

        const appointmentsData = await executeQuery(GET_APPOINTMENTS_SAFE, {
          filter: {
            startDate: start.getTime(),
            endDate: end.getTime(),
            eventType: 'APPOINTMENT',
            attendees: [patientId],
          },
          pagination: { limit: 50 },
        });
        setPatientAppointments(appointmentsData?.events?.data || []);
      } catch (err) {
        console.log('Error fetching patient appointments:', err);
        setPatientAppointments([]);
      }
    };

    fetchPatientAppointments();
  }, [currentSelectedDate, patientId]);

  // Filter time slots when consultant selection changes
  useEffect(() => {
    if (selectedConsultant === null) {
      // Show all slots
      setTimeSlots(allTimeSlots);
    } else {
      // Filter slots for selected consultant
      const filteredSlots = allTimeSlots.filter((slot) =>
        slot.consultantIds.includes(selectedConsultant.consultantId),
      );
      setTimeSlots(filteredSlots);
    }
    // Reset selected time slot when consultant changes
    setSelectedTimeSlot(null);
  }, [selectedConsultant, allTimeSlots]);

  const generateNext14Days = () => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = [
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
      'Nov',
      'Dec',
    ];
    const dates = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
      const dateObj = new Date(today);
      dateObj.setDate(today.getDate() + i);
      const dayOfWeek = dateObj.getDay();

      dates.push({
        id: i,
        day: days[dayOfWeek],
        date: dateObj.getDate().toString(),
        month: months[dateObj.getMonth()],
        fullDate: new Date(dateObj),
        isToday: dateObj.toDateString() === new Date().toDateString(),
        slots: null, // Will be updated after fetching
      });
    }

    return dates;
  };

  const handleDateSelect = (date) => {
    const dateKey = `${date.day}, ${date.date} ${date.month}`;
    setSelectedDate(dateKey);
    setSelectedTimeSlot(null);
    setSelectedConsultant(null); // Reset consultant selection when date changes
    setPatientAppointments([]); // Clear while loading new date
    setCurrentSelectedDate(date.fullDate);
  };

  const processSlots = (consultants, patientAppointments = []) => {
    const slotMap = new Map();

    consultants.forEach((consultant) => {
      consultant.availableSlots?.forEach((slot) => {
        const startTime = new Date(slot.startTime * 1000);
        const endTime = new Date(slot.endTime * 1000);

        // Check if this slot overlaps with any of the patient's existing appointments
        const hasOverlap = patientAppointments.some((appt) => {
          const apptStart = new Date(appt.startTime);
          const apptEnd = new Date(appt.endTime);
          return startTime < apptEnd && endTime > apptStart;
        });
        if (hasOverlap) return; // Skip this slot

        const timeKey = startTime.toISOString();

        if (!slotMap.has(timeKey)) {
          slotMap.set(timeKey, {
            startTime: startTime.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }),
            endTime: endTime.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            }),
            displayTime: `${startTime.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })} - ${endTime.toLocaleTimeString('en-US', {
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })}`,
            isAvailable: true,
            consultantIds: [consultant.consultantId],
            consultantNames: [consultant.consultantName],
            centerIds: [slot.centerId],
            centerNames: [slot.centerName],
            startTimeRaw: startTime.toISOString(),
            endTimeRaw: endTime.toISOString(),
          });
        } else {
          const existing = slotMap.get(timeKey);
          if (!existing.consultantIds.includes(consultant.consultantId)) {
            existing.consultantIds.push(consultant.consultantId);
            existing.consultantNames.push(consultant.consultantName);
            existing.centerIds.push(slot.centerId);
            existing.centerNames.push(slot.centerName);
          }
        }
      });
    });

    return Array.from(slotMap.values()).sort(
      (a, b) => new Date(a.startTimeRaw).getTime() - new Date(b.startTimeRaw).getTime(),
    );
  };

  const handleTimeSlotPress = (slot) => {
    if (!slot.isAvailable) return;
    setSelectedTimeSlot(slot);
  };

  const handleConsultantSelect = (consultant) => {
    setSelectedConsultant(consultant);
  };

  const handleContinue = () => {
    if (selectedTimeSlot) {
      let consultantId, consultantIndex, centerId, centerName;

      if (selectedConsultant) {
        // Use the selected consultant
        consultantId = selectedConsultant.consultantId;
        consultantIndex = selectedTimeSlot.consultantIds.indexOf(consultantId);
        centerId = selectedTimeSlot.centerIds[consultantIndex];
        centerName = selectedTimeSlot.centerNames[consultantIndex];
      } else {
        // Randomly select a consultant from available ones for this slot
        const randomIndex = Math.floor(Math.random() * selectedTimeSlot.consultantIds.length);
        consultantId = selectedTimeSlot.consultantIds[randomIndex];
        centerId = selectedTimeSlot.centerIds[randomIndex];
        centerName = selectedTimeSlot.centerNames[randomIndex];
      }

      onSlotSelect(consultantId, selectedTimeSlot, centerId, centerName);
    }
  };

  const getSelectedConsultantDisplay = () => {
    if (selectedConsultant === null) {
      return {
        name: 'Any available',
        subtitle: 'First available consultant for your session',
      };
    }
    return {
      name: selectedConsultant.consultantName,
      subtitle: selectedConsultant.designation || designation || 'Physiotherapist',
    };
  };

  const renderDateItem = ({ item }) => {
    const dateKey = `${item.day}, ${item.date} ${item.month}`;
    const isSelected = selectedDate === dateKey;

    return (
      <TouchableOpacity
        style={[styles.dateCard, isSelected && styles.dateCardSelected]}
        onPress={() => handleDateSelect(item)}
        activeOpacity={0.7}
      >
        <SmallText
          style={[
            styles.dateDay,
            isSelected && styles.dateDaySelected,
            item.isToday && styles.dateDayToday,
          ]}
        >
          {item.day}, {item.date} {item.month}
        </SmallText>
        <SmallText
          style={[
            styles.dateSlots,
            isSelected && styles.dateSlotsSelected,
            item.slots === 0 && styles.dateSlotsEmpty,
          ]}
        >
          {item.slots !== null ? `${item.slots} slots` : 'Click to see slots'}
        </SmallText>
      </TouchableOpacity>
    );
  };

  const renderTimeSlot = ({ item }) => {
    const isSelected =
      selectedTimeSlot?.startTimeRaw === item.startTimeRaw &&
      selectedTimeSlot?.endTimeRaw === item.endTimeRaw;

    // Get consultant name and center for this slot
    const consultantName = selectedConsultant
      ? selectedConsultant.consultantName
      : item.consultantNames[0];
    const centerIndex = selectedConsultant
      ? item.consultantIds.indexOf(selectedConsultant.consultantId)
      : 0;
    const centerName = item.centerNames[centerIndex >= 0 ? centerIndex : 0];

    return (
      <TouchableOpacity
        style={[
          styles.timeSlotCard,
          isSelected && styles.timeSlotCardSelected,
          !item.isAvailable && styles.timeSlotCardDisabled,
        ]}
        onPress={() => handleTimeSlotPress(item)}
        disabled={!item.isAvailable}
        activeOpacity={0.7}
      >
        <BodyText
          style={[
            styles.timeSlotText,
            isSelected && styles.timeSlotTextSelected,
            !item.isAvailable && styles.timeSlotTextDisabled,
          ]}
        >
          {item.displayTime}
        </BodyText>
        <SmallText
          style={[styles.consultantNameText, isSelected && styles.consultantNameTextSelected]}
        >
          {consultantName}
        </SmallText>
        <SmallText style={[styles.centerNameText, isSelected && styles.centerNameTextSelected]}>
          {centerName}
        </SmallText>
      </TouchableOpacity>
    );
  };

  const consultantDisplay = getSelectedConsultantDisplay();

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          {/* Select Preferred Consultant */}
          <View style={styles.consultantSection}>
            <H3Text style={styles.consultantSectionTitle}>Select preferred consultant</H3Text>

            <TouchableOpacity
              style={styles.consultantDropdown}
              onPress={() => setShowConsultantModal(true)}
              activeOpacity={0.7}
            >
              <View style={styles.consultantDropdownContent}>
                <View style={styles.consultantAvatarContainer}>
                  <Ionicons name="person-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.consultantDropdownInfo}>
                  <BodyText style={styles.consultantDropdownName}>
                    {consultantDisplay.name}
                  </BodyText>
                  <SmallText style={styles.consultantDropdownSubtitle}>
                    {consultantDisplay.subtitle}
                  </SmallText>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.secondary} />
              </View>
            </TouchableOpacity>
          </View>

          <H3Text style={styles.sectionTitle}>Visit details</H3Text>

          {/* Date Selection */}
          <View style={styles.dateContainer}>
            <FlatList
              ref={dateScrollRef}
              data={availableDates}
              renderItem={renderDateItem}
              keyExtractor={(item) => item.id.toString()}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.dateList}
            />
          </View>

          {/* Time Slots */}
          {selectedDate && (
            <View style={styles.timeSlotsSection}>
              <H3Text style={styles.timeSlotsTitle}>Available time slots</H3Text>

              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color={colors.primary} />
                  <SmallText style={styles.loadingText}>Loading slots...</SmallText>
                </View>
              ) : error ? (
                <View style={styles.errorContainer}>
                  <Ionicons name="alert-circle-outline" size={48} color={colors.danger} />
                  <BodyText style={styles.errorText}>{error}</BodyText>
                </View>
              ) : timeSlots.length > 0 ? (
                <FlatList
                  data={timeSlots}
                  renderItem={renderTimeSlot}
                  keyExtractor={(item, index) => `${item.startTimeRaw}-${index}`}
                  numColumns={2}
                  columnWrapperStyle={styles.timeSlotRow}
                  scrollEnabled={false}
                />
              ) : (
                <View style={styles.emptyContainer}>
                  <Ionicons name="time-outline" size={48} color="#EF4444" />
                  <BodyText style={styles.emptyText}>
                    {selectedConsultant
                      ? `No available time slots for ${selectedConsultant.consultantName} on this date`
                      : 'No available time slots for this date'}
                  </BodyText>
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton title="Continue" onPress={handleContinue} disabled={!selectedTimeSlot} />
      </View>

      {/* Consultant Selection Modal */}
      <ConsultantSelectionModal
        visible={showConsultantModal}
        onClose={() => setShowConsultantModal(false)}
        consultants={availableConsultants}
        selectedConsultant={selectedConsultant}
        onSelectConsultant={handleConsultantSelect}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingTop: 16,
    paddingBottom: 100,
  },
  consultantSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  consultantSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  consultantDropdown: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    padding: 12,
  },
  consultantDropdownContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  consultantAvatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  consultantDropdownInfo: {
    flex: 1,
  },
  consultantDropdownName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  consultantDropdownSubtitle: {
    fontSize: 14,
    color: colors.secondary,
  },
  dateContainer: {
    marginBottom: 24,
  },
  dateList: {
    paddingHorizontal: 16,
  },
  dateCard: {
    minWidth: 120,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: colors.white,
    alignItems: 'center',
    marginRight: 12,
  },
  dateCardSelected: {
    borderColor: '#DDFE71',
    backgroundColor: '#F7FEE7',
  },
  dateDay: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: 4,
  },
  dateDaySelected: {
    color: colors.primary,
  },
  dateDayToday: {
    color: '#3B82F6',
  },
  dateSlots: {
    fontSize: 12,
    color: colors.secondary,
  },
  dateSlotsSelected: {
    color: colors.primary,
  },
  dateSlotsEmpty: {
    color: '#EF4444',
  },
  timeSlotsSection: {
    paddingHorizontal: 20,
  },
  timeSlotsTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: colors.primary,
    marginBottom: 12,
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    color: colors.secondary,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  errorText: {
    marginTop: 12,
    color: colors.danger,
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    color: '#EF4444',
    fontWeight: '500',
    textAlign: 'center',
  },
  timeSlotRow: {
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  timeSlotCard: {
    flex: 0.48,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: colors.white,
    alignItems: 'center',
  },
  timeSlotCardSelected: {
    borderColor: '#DDFE71',
    backgroundColor: '#F7FEE7',
  },
  timeSlotCardDisabled: {
    borderColor: '#F3F4F6',
    backgroundColor: '#F9FAFB',
  },
  timeSlotText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  timeSlotTextSelected: {
    color: colors.primary,
  },
  timeSlotTextDisabled: {
    color: '#9CA3AF',
  },
  consultantNameText: {
    fontSize: 12,
    color: colors.secondary,
    textAlign: 'center',
  },
  consultantNameTextSelected: {
    color: colors.primary,
  },
  centerNameText: {
    fontSize: 11,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 2,
  },
  centerNameTextSelected: {
    color: colors.secondary,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    padding: 16,
    paddingBottom: 32,
  },
});

export default ConsultantSlotSelectionStep;
