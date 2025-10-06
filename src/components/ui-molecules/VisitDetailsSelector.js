import React, { useRef, useState, useEffect, useCallback, useMemo } from 'react';
import { View, ScrollView, TouchableOpacity, Text, ActivityIndicator } from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import { useAvailableSlots } from '../../hooks/useAvailableSlots';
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
        }
      ]}
      onPress={() => onPress(slot)}
    >
      <SmallText style={{ color: selected ? colors.primary : colors.tertiary, fontFamily: fonts.dmSans.semi }}>{slot.time}</SmallText>
      {slot.consultantName && (
        <SmallText style={{ color: selected ? colors.primary : colors.tertiary, fontSize: 10, marginTop: 2 }}>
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
        <SmallText style={{ marginTop: 8, color: colors.tertiary }}>Loading available slots...</SmallText>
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
    rows.push([
      slots[i],
      slots[i + 1] || null
    ]);
  }

  return (
    <View>
      {rows.map((row, rowIndex) => (
        <View key={rowIndex} style={{ flexDirection: 'row', marginBottom: 12 }}>
          <View style={{ flex: 1, marginRight: 10 }}>
            <TimeSlot
              slot={row[0]}
              selected={selectedTime === row[0].id}
              onPress={onTimeSelect}
            />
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

const DateOption = ({ date, day, month, slots, selected, onPress, onLayout, loading }) => {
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
        }
      ]}
      onPress={onPress}
      onLayout={onLayout}
    >
      <BodyText style={{ 
        color: selected ? colors.primary : colors.tertiary,
        fontFamily: selected ? fonts.dmSans.bold : fonts.dmSans.regular,
        marginBottom: 4,
      }}>
        {day}, {date} {month}
      </BodyText>
      <SmallText style={{ 
        color: selected ? colors.primary : colors.tertiary,
      }}>
        {loading ? 'Loading...' : `${slots} slots available`}
      </SmallText>
    </TouchableOpacity>
  );
};

const generateNextTenDays = () => {
  const dates = [];
  const today = new Date();
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  for (let i = 0; i < 10; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    dates.push({
      id: i + 1,
      day: days[date.getDay()],
      date: date.getDate().toString(),
      month: months[date.getMonth()],
      dateObj: new Date(date),
      slots: 0 // Will be updated with real data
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
  onTimeSlotsUpdate,
  title = 'Visit details'
}) => {
  const datesScrollRef = useRef(null);
  const datePositions = useRef({}).current;
  const dateWidths = useRef({}).current;
  const [selectedDate, setSelectedDate] = useState(`${dates[0].day}, ${dates[0].date} ${dates[0].month}`);
  const [selectedDateObj, setSelectedDateObj] = useState(dates[0].dateObj);


  const [centerId, setCenterId] = useState(null);
  const [datesWithSlots, setDatesWithSlots] = useState(dates);
  
  // Get availability slots for selected date
  const { availableSlots, loading, error } = useAvailableSlots({
    centerId,
    date: selectedDateObj,
    serviceDurationInMinutes: 75,
    consultantId: null,
    isReturningUser: false
  });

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
    return availableSlots.map((slot, index) => {
      const startTime = new Date(slot.startTime);
      const endTime = new Date(slot.endTime);
      const startStr = startTime.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      });
      const endStr = endTime.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit', 
        hour12: true 
      });
      return {
        id: `${slot.startTime}-${slot.consultantId}`, // Unique ID
        time: `${startStr} - ${endStr}`,
        consultantId: slot.consultantId,
        consultantName: slot.consultantName,
        startTime: slot.startTime,
        endTime: slot.endTime
      };
    });
  }, [availableSlots]);

  // Update dates with actual slot counts
  useEffect(() => {
    if (centerId) {
      const updatedDates = dates.map(date => ({
        ...date,
        slots: date.dateObj.toDateString() === selectedDateObj.toDateString() ? availableSlots.length : date.slots
      }));
      setDatesWithSlots(updatedDates);
    }
  }, [availableSlots, selectedDateObj, centerId]);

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
        animated: true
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
      <H3Text style={[twStyles["px-20"], twStyles["mb-10"]]}>{title}</H3Text>
      <ScrollView
        ref={datesScrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[
          twStyles["px-16"],
          twStyles["py-12"],
          {
            backgroundColor: colors.white,
          }
        ]}
      >
        {datesWithSlots.map((date) => (
          <DateOption
            key={date.id}
            day={date.day}
            date={date.date}
            month={date.month}
            slots={date.slots}
            loading={loading && date.dateObj.toDateString() === selectedDateObj.toDateString()}
            selected={selectedDate === `${date.day}, ${date.date} ${date.month}`}
            onPress={() => handleDatePress(date)}
            onLayout={(event) => handleDateLayout(date, event)}
          />
        ))}
      </ScrollView>

      <View style={[twStyles["px-20"], twStyles["mt-16"]]}>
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