import React from 'react';
import { View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { PrimaryButton } from '../ui-atoms/Buttons';
import { TextInputField } from '../ui-atoms/Inputs';
import { DashedDivider } from '../ui-atoms/Divider';
import { BodyText } from '../ui-atoms/Typography';
import BottomSheet from './BottomSheet';

const TimelineSearchSheet = ({ isVisible, onClose, searchValue, setSearchValue, searchHistory }) => {
  return (
    <BottomSheet isVisible={isVisible} onClose={onClose} isFullExpanded={true}>
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
          <View style={{ marginRight: 12 }}>
            <PrimaryButton icon="chevron-back" fullWidth={false} onPress={onClose} />
          </View>
          <View style={{ flex: 1 }}>
            <TextInputField
              value={searchValue}
              onChangeText={setSearchValue}
              placeholder="Type to search here..."
              style={{ marginBottom: 0 }}
            />
          </View>
        </View>
        <BodyText style={{ color: colors.secondary, marginBottom: 16 }}>Search History</BodyText>
        {searchHistory.map((item, idx) => (
          <View key={item}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8 }}>
              <Ionicons name="time-outline" size={18} color={colors.primary} style={{ marginRight: 8 }} />
              <BodyText>{item}</BodyText>
            </View>
            {idx < searchHistory.length - 1 && (
              <DashedDivider style={{ marginLeft: 26, marginVertical: 0 }} color={colors.disabled} />
            )}
          </View>
        ))}
      </View>
    </BottomSheet>
  );
};

export default TimelineSearchSheet; 