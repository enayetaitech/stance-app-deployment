import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import Icon from 'react-native-vector-icons/Ionicons';
import { fonts } from '../../theme/fonts';
const LocationOption = ({ location, address, selected, onSelect }) => {
  return (
    <TouchableOpacity
      style={[styles.locationOption, selected && styles.locationOptionSelected]}
      onPress={() => onSelect(location)}
    >
      <View style={styles.iconContainer}>
        <Icon 
          name="location-outline" 
          size={20} 
          color={selected ? '#1F2937' : '#6B7280'} 
        />
      </View>
      <View style={styles.locationInfo}>
        <BodyText style={styles.locationName}>
          {location}
        </BodyText>
        <SmallText style={styles.locationAddress}>
          {address}
        </SmallText>
      </View>
    </TouchableOpacity>
  );
};

const LocationSelector = ({ locations, selectedLocation, onLocationSelect }) => {
  return (
    <ScrollView 
      style={styles.container}
      showsVerticalScrollIndicator={false}
      bounces={false}
      contentContainerStyle={styles.scrollContent}
    >
      {locations.map((loc, index) => (
        <LocationOption
          key={index}
          location={loc.name}
          address={loc.address}
          selected={selectedLocation === loc.name}
          onSelect={onLocationSelect}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  locationOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    backgroundColor: 'white',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    marginBottom: 16,
  },
  locationOptionSelected: {
    borderColor: '#1F2937',
    borderWidth: 1.5,
  },
  iconContainer: {
    marginRight: 16,
    marginTop: 2,
  },
  locationInfo: {
    flex: 1,
  },
  locationName: {
    fontSize: 14,
    lineHeight: 20,
    color: '#1C1A4B',
    fontFamily: fonts.dmSans.medium,
    fontWeight: '500',
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 12,
    lineHeight: 20,
    color: '#1C1A4B80',
    fontFamily: fonts.dmSans.medium,
    fontWeight: '500',
  },
});

export default LocationSelector; 