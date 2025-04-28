import React, { useRef, useState } from 'react';
import { View, ScrollView, TouchableOpacity, Text } from 'react-native';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';

const TimeSlot = ({ time, onPress, selected }) => {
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
      onPress={onPress}
    >
      <SmallText style={{ color: selected ? colors.primary : colors.tertiary, fontFamily: fonts.dmSans.semi }}>{time}</SmallText>
    </TouchableOpacity>
  );
};

const TimeSlotTable = ({ slots, selectedTime, onTimeSelect }) => {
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
              time={row[0].time}
              selected={selectedTime === row[0].time}
              onPress={() => onTimeSelect(row[0].time)}
            />
          </View>
          {row[1] && (
            <View style={{ flex: 1, marginLeft: 10 }}>
              <TimeSlot
                time={row[1].time}
                selected={selectedTime === row[1].time}
                onPress={() => onTimeSelect(row[1].time)}
              />
            </View>
          )}
        </View>
      ))}
    </View>
  );
};

const DateOption = ({ date, day, month, slots, selected, onPress, onLayout }) => {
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
        {slots} slots available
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
      slots: Math.floor(Math.random() * 4) + 5
    });
  }
  return dates;
};

const timeSlots = [
  { id: 1, time: '10:00AM - 11:00AM' },
  { id: 2, time: '11:00AM - 12:00PM' },
  { id: 3, time: '12:00PM - 1:00PM' },
  { id: 4, time: '1:00PM - 2:00PM' },
  { id: 5, time: '2:00PM - 3:00PM' },
  { id: 6, time: '3:00PM - 4:00PM' },
  { id: 7, time: '4:00PM - 5:00PM' },
  { id: 8, time: '5:00PM - 6:00PM' },
  { id: 9, time: '6:00PM - 7:00PM' },
  { id: 10, time: '7:00PM - 8:00PM' },
];

export const VisitDetailsSelector = ({ 
  dates = generateNextTenDays(), 
  onDateSelect,
  onTimeSelect,
  selectedTime,
  title = 'Visit details'
}) => {
  const datesScrollRef = useRef(null);
  const datePositions = useRef({}).current;
  const dateWidths = useRef({}).current;
  const [selectedDate, setSelectedDate] = useState(`${dates[0].day}, ${dates[0].date} ${dates[0].month}`);

  const handleDatePress = (date) => {
    const newSelectedDate = `${date.day}, ${date.date} ${date.month}`;
    setSelectedDate(newSelectedDate);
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
        {dates.map((date) => (
          <DateOption
            key={date.id}
            day={date.day}
            date={date.date}
            month={date.month}
            slots={date.slots}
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
          />
      </View>
    </View>
  );
}; 