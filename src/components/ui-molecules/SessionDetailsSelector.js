import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Card } from '../ui-atoms/Card';
import { H3Text, SmallText } from '../ui-atoms/Typography';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';

const LocationSelectorButton = ({ location, onPress }) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <Card style={[twStyles.row, twStyles['space-between']]}>
        <View>
          <SmallText>Select preferred location</SmallText>
          <H3Text style={{ fontSize: 14 }}>{location}</H3Text>
        </View>
        <View
          style={{
            width: 10,
            height: 10,
            borderTopWidth: 2,
            borderRightWidth: 2,
            borderColor: colors.primary,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </Card>
    </TouchableOpacity>
  );
};

export const SessionDetailsSelector = ({ location, onLocationPress }) => {
  return (
    <View>
      <H3Text style={[twStyles['mb-10']]}>Session details</H3Text>
      <LocationSelectorButton location={location || 'Select Location'} onPress={onLocationPress} />
    </View>
  );
};
