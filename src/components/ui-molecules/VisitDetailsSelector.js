import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { useAvailability } from '../../hooks/useAvailability';
import { useCenterAvailability } from '../../hooks/useCenterAvailability';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TimeSlot = ({ slot, onPress, selected }) => {
  return (
    <TouchableOpacity
      style={[
        {
          borderRadius: 12,
          paddingVertical: 10,
          alignItems: 'center',
          borderWidth: 1,
          borderColor: selected ? colors.primary : colors.borderGradient.start,
          backgroundColor: selected ? colors.active : 'white',
        },
      ]}
      onPress={() => onPress(slot)}
    >
      <SmallText
        style={{
          color: selected ? colors.primary : colors.tertiary,
          fontFamily: fonts.dmSans.semi,
        }}
      >
        {slot.time}
      </SmallText>
      {slot.consultantName && (
        <SmallText
          style={{ color: selected ? colors.primary : colors.tertiary, fontSize: 10, marginTop: 2 }}
        >
          {slot.consultantName}
        </SmallText>
      )}
    </TouchableOpacity>
  );
};

const TimeSlotTable = ({ slots, selectedTime, onTimeSelect, loading }) => {
  if (loading) {
    return (
      <View style={[twStyles.center, { paddingVertical: 40 }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <SmallText style={{ marginTop: 8, color: colors.tertiary }}>
          Loading available slots...
        </SmallText>
      </View>
    );
  }

  if (!slots || slots.length === 0) {
    return (
      <View style={[twStyles.center, { paddingVertical: 40 }]}>
        <SmallText style={{ color: colors.tertiary }}>No available slots for this date</SmallText>
      </View>
    );
  }
  const rows = [];
  for (let i = 0; i < slots.length; i += 2) {
    rows.push([slots[i], slots[i + 1] || null]);
  }

  return (
    <View>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: 'row', marginBottom: 12 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <TimeSlot slot={row[0]} selected={selectedTime === row[0].id} onPress={onTimeSelect} />
          </View>
          {row[1] && (
            <View style={{ flex: 1, marginLeft: 10 }}>
              <TimeSlot
                slot={row[1]}
                selected={selectedTime === row[1].id}
                onPress={onTimeSelect}
              />
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

const DateOption = ({
  date,
  day,
  month,
  slots,
  selected,
  onPress,
  onLayout,
  loading,
  disabled,
}) => {
  return (
    <TouchableOpacity
      style={[
        twStyles.center,
        {
          backgroundColor: selected ? colors.active : colors.disabled,
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: 8,
          marginRight: 8,
          opacity: disabled ? 0.5 : 1,
        },
      ]}
      onPress={disabled ? undefined : onPress}
      onLayout={onLayout}
      disabled={disabled}
    >
      <BodyText
        style={{
          color: selected ? colors.primary : colors.tertiary,
          fontFamily: selected ? fonts.dmSans.bold : fonts.dmSans.regular,
          marginBottom: 4,
        }}
      >
        {day}, {date} {month}
      </BodyText>
      <SmallText
        style={{
          color: selected ? colors.primary : colors.tertiary,
        }}
      >
        {loading ? 'Loading...' : `${slots} slots available`}
      </SmallText>
    </TouchableOpacity>
  );
};

const generateNextTenDays = () => {
  const dates = [];
  const today = new Date();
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

  for (let i = 0; i < 10; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push({
      id: i + 1,
      day: days[date.getDay()],
      date: date.getDate().toString(),
      month: months[date.getMonth()],
      dateObj: new Date(date),
      slots: 0, // Will be updated with real data
    });
  }
  return dates;
};

export const VisitDetailsSelector = ({
  dates = generateNextTenDays(),
  onDateSelect,
  onTimeSelect,
  selectedTime,
  selectedCenterId,
  selectedConsultantId,
  onTimeSlotsUpdate,
  title = 'Visit details',
  initialSelectedDate = null,
  deliveryMode = 'IN_PERSON',
  serviceDurationInMinutes = 75, // Default to 75 if not provided
  designation = null, // Physiotherapist or SNC_Coach
}) => {
  const datesScrollRef = useRef(null);
  const datePositions = useRef({}).current;
  const dateWidths = useRef({}).current;

  // Use initialSelectedDate if provided, otherwise default to today
  const defaultDate = initialSelectedDate
    ? (() => {
        // If initialSelectedDate is already in the format "Mon, 25 Nov", use it directly
        if (typeof initialSelectedDate === 'string' && initialSelectedDate.includes(',')) {
          // Find matching date object from dates array
          const matchingDate = dates.find(
            (d) => `${d.day}, ${d.date} ${d.month}` === initialSelectedDate,
          );
          return {
            formatted: initialSelectedDate,
            dateObj: matchingDate ? matchingDate.dateObj : dates[0].dateObj,
          };
        }
        // Otherwise parse as Date object
        const date = new Date(initialSelectedDate);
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
        return {
          formatted: `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`,
          dateObj: date,
        };
      })()
    : {
        formatted: `${dates[0].day}, ${dates[0].date} ${dates[0].month}`,
        dateObj: dates[0].dateObj,
      };

  const [selectedDate, setSelectedDate] = useState(defaultDate.formatted);
  const [selectedDateObj, setSelectedDateObj] = useState(defaultDate.dateObj);

  const [centerId, setCenterId] = useState(null);
  const [datesWithSlots, setDatesWithSlots] = useState(dates);
  const [slotCounts, setSlotCounts] = useState(new Map()); // Persistent slot counts

  // Get availability slots for selected date using backend API
  // Create separate start and end date objects for the API call
  const startDate = useMemo(() => {
    const start = new Date(selectedDateObj);
    start.setHours(0, 0, 0, 0);
    return start;
  }, [selectedDateObj.getTime()]);

  const endDate = useMemo(() => {
    const end = new Date(selectedDateObj);
    end.setHours(23, 59, 59, 999);
    return end;
  }, [selectedDateObj.getTime()]);

  const { consultants, loading, error } = useCenterAvailability({
    centerId,
    startDate,
    endDate,
    serviceDuration: serviceDurationInMinutes,
    consultantId: selectedConsultantId,
    designation: designation || null,
    deliveryMode: deliveryMode === 'IN_PERSON' ? 'OFFLINE' : 'ONLINE',
    enabled: !!centerId,
  });

  // Log when consultant changes to track slot refresh
  // Update selected date when initialSelectedDate prop changes
  useEffect(() => {
    if (initialSelectedDate && initialSelectedDate !== selectedDate) {
      console.log('📅 VisitDetailsSelector: Updating selected date to:', initialSelectedDate);
      if (typeof initialSelectedDate === 'string' && initialSelectedDate.includes(',')) {
        const matchingDate = dates.find(
          (d) => `${d.day}, ${d.date} ${d.month}` === initialSelectedDate,
        );
        if (matchingDate) {
          setSelectedDate(initialSelectedDate);
          setSelectedDateObj(matchingDate.dateObj);
        }
      }
    }
  }, [initialSelectedDate]);

  useEffect(() => {
    console.log('🔄 VisitDetailsSelector: Consultant changed to:', selectedConsultantId);
    console.log('🔄 This will trigger useAvailableSlots refresh');
  }, [selectedConsultantId]);

  useEffect(() => {
    if (selectedCenterId && selectedCenterId !== centerId) {
      console.log('Setting center ID to:', selectedCenterId);
      setCenterId(selectedCenterId);
    } else if (!selectedCenterId && !centerId) {
      loadCenterId();
    }
  }, [selectedCenterId]);

  const loadCenterId = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        const centers = userData.user?.profileData?.centers;
        if (centers && centers.length > 0) {
          const centerIdValue = typeof centers[0] === 'string' ? centers[0] : centers[0]._id;
          console.log('Loading patient center ID:', centerIdValue);
          setCenterId(centerIdValue);
        }
      }
    } catch (error) {
      console.log('Error loading center ID:', error);
    }
  };

  // Convert availability slots to time slot format
  const timeSlots = useMemo(() => {
    const availableSlots = consultants.flatMap((consultant) =>
      consultant.availableSlots.map((slot) => ({
        startTime: slot.startTime * 1000, // Convert seconds to milliseconds
        endTime: slot.endTime * 1000, // Convert seconds to milliseconds
        consultantId: consultant.consultantId,
        consultantName: consultant.consultantName,
        centerId: slot.centerId,
        centerName: slot.centerName,
      }))
    );

    return availableSlots.map((slot, index) => {
      const startTime = new Date(slot.startTime);
      const endTime = new Date(slot.endTime);
      const startStr = startTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      const endStr = endTime.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
      return {
        id: `${slot.startTime}-${slot.consultantId}`, // Unique ID
        time: `${startStr} - ${endStr}`,
        consultantId: slot.consultantId,
        consultantName: slot.consultantName,
        startTime: slot.startTime,
        endTime: slot.endTime,
      };
    });
  }, [consultants]);

  // Update dates with actual slot counts and persist them
  useEffect(() => {
    if (centerId && !loading) {
      const availableSlots = consultants.flatMap((consultant) => consultant.availableSlots);
      const dateKey = `${selectedDateObj.toDateString()}-${selectedCenterId}-${selectedConsultantId || 'all'}`;
      const newSlotCounts = new Map(slotCounts);
      newSlotCounts.set(dateKey, availableSlots.length);
      setSlotCounts(newSlotCounts);

      console.log('💾 Persisting slot count:', availableSlots.length, 'for date:', dateKey);

      const updatedDates = dates.map((date) => {
        const currentDateKey = `${date.dateObj.toDateString()}-${selectedCenterId}-${selectedConsultantId || 'all'}`;
        const persistedCount = newSlotCounts.get(currentDateKey);

        return {
          ...date,
          slots: persistedCount !== undefined ? persistedCount : date.slots,
        };
      });
      setDatesWithSlots(updatedDates);
    }
  }, [consultants, selectedDateObj, centerId, loading, selectedCenterId, selectedConsultantId]);

  // Update slot counts when consultant/center changes
  useEffect(() => {
    if (centerId) {
      const updatedDates = dates.map((date) => {
        const dateKey = `${date.dateObj.toDateString()}-${selectedCenterId}-${selectedConsultantId || 'all'}`;
        const persistedCount = slotCounts.get(dateKey);

        return {
          ...date,
          slots: persistedCount !== undefined ? persistedCount : 0,
        };
      });
      setDatesWithSlots(updatedDates);
    }
  }, [selectedCenterId, selectedConsultantId, slotCounts]);

  // Notify parent component of updated timeSlots
  useEffect(() => {
    if (onTimeSlotsUpdate) {
      onTimeSlotsUpdate(timeSlots);
    }
  }, [timeSlots]);

  const handleDatePress = (date) => {
    const newSelectedDate = `${date.day}, ${date.date} ${date.month}`;
    setSelectedDate(newSelectedDate);
    setSelectedDateObj(date.dateObj);
    onDateSelect(newSelectedDate);

    if (datesScrollRef.current && datePositions[newSelectedDate] !== undefined) {
      datesScrollRef.current.scrollTo({
        x: Math.max(0, datePositions[newSelectedDate]),
        animated: true,
      });
    }
  };

  const handleDateLayout = (date, event) => {
    const { x, width } = event.nativeEvent.layout;
    const dateKey = `${date.day}, ${date.date} ${date.month}`;
    datePositions[dateKey] = x;
    dateWidths[dateKey] = width;
  };

  return (
    <View>
      <H3Text style={[twStyles['px-20'], twStyles['mb-10']]}>{title}</H3Text>
      <ScrollView
        ref={datesScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled={true}
        style={[
          twStyles['px-16'],
          twStyles['py-12'],
          {
            backgroundColor: colors.white,
          },
        ]}
      >
        {datesWithSlots.map((date) => {
          const isCurrentDate = date.dateObj.toDateString() === selectedDateObj.toDateString();
          const isDateLoading = loading && isCurrentDate;
          const isOtherDateDisabled = loading && !isCurrentDate;

          return (
            <DateOption
              key={date.id}
              day={date.day}
              date={date.date}
              month={date.month}
              slots={date.slots}
              loading={isDateLoading}
              selected={selectedDate === `${date.day}, ${date.date} ${date.month}`}
              onPress={() => handleDatePress(date)}
              onLayout={(event) => handleDateLayout(date, event)}
              disabled={isOtherDateDisabled}
            />
          );
        })}
      </ScrollView>

      <View style={[twStyles['px-20'], twStyles['mt-16']]}>
        <TimeSlotTable
          slots={timeSlots}
          selectedTime={selectedTime}
          onTimeSelect={onTimeSelect}
          loading={loading}
        />
      </View>
    </View>
  );
};
