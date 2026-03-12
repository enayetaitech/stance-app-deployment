import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BodyText, SmallText } from '../ui-atoms/Typography';
import { colors } from '../../theme/colors';
import BottomSheet from './BottomSheet';

const SessionTypeModal = ({ visible, onClose, onSelectInPerson, onSelectOnline, hideInPerson = false }) => {
  return (
    <BottomSheet isVisible={visible} onClose={onClose} title="Select Session Type">
      <View style={styles.optionsContainer}>
        {!hideInPerson && (
          <TouchableOpacity style={styles.optionCard} onPress={onSelectInPerson} activeOpacity={0.7}>
            <View style={styles.optionContent}>
              <View style={styles.iconContainer}>
                <Ionicons name="business-outline" size={24} color={colors.primary} />
              </View>
              <View style={styles.textContainer}>
                <BodyText style={styles.optionTitle}>In Person</BodyText>
                <SmallText style={styles.optionDescription}>Visit our clinic for your session</SmallText>
              </View>
            </View>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.optionCard} onPress={onSelectOnline} activeOpacity={0.7}>
          <View style={styles.optionContent}>
            <View style={styles.iconContainer}>
              <Ionicons name="desktop-outline" size={24} color={colors.primary} />
            </View>
            <View style={styles.textContainer}>
              <BodyText style={styles.optionTitle}>Online</BodyText>
              <SmallText style={styles.optionDescription}>Join your session remotely</SmallText>
            </View>
          </View>
        </TouchableOpacity>
      </View>
    </BottomSheet>
  );
};

const styles = StyleSheet.create({
  optionsContainer: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  optionCard: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 16,
    padding: 16,
    backgroundColor: colors.white,
    marginBottom: 12,
  },
  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  textContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 14,
    color: '#6B7280',
  },
});

export default SessionTypeModal;
