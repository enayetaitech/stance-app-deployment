import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H3Text, BodyText, SmallText } from '../ui-atoms/Typography';
import { colors } from '../../theme/colors';

const { height: screenHeight } = Dimensions.get('window');

const SessionTypeModal = ({ visible, onClose, onSelectInPerson, onSelectOnline, hideInPerson = false }) => {
  const handleInPersonPress = () => {
    onSelectInPerson();
  };

  const handleOnlinePress = () => {
    onSelectOnline();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContainer}>
              {/* Header */}
              <View style={styles.header}>
                <H3Text style={styles.headerTitle}>Select Session Type</H3Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {/* Options */}
              <View style={styles.optionsContainer}>
                {/* In Person Option */}
                {!hideInPerson && (
                  <TouchableOpacity
                    style={styles.optionCard}
                    onPress={handleInPersonPress}
                    activeOpacity={0.7}
                  >
                    <View style={styles.optionContent}>
                      <View style={styles.iconContainer}>
                        <Ionicons name="business-outline" size={24} color={colors.primary} />
                      </View>
                      <View style={styles.textContainer}>
                        <BodyText style={styles.optionTitle}>In Person</BodyText>
                        <SmallText style={styles.optionDescription}>
                          Visit our clinic for your session
                        </SmallText>
                      </View>
                    </View>
                  </TouchableOpacity>
                )}

                {/* Online Option */}
                <TouchableOpacity
                  style={styles.optionCard}
                  onPress={handleOnlinePress}
                  activeOpacity={0.7}
                >
                  <View style={styles.optionContent}>
                    <View style={styles.iconContainer}>
                      <Ionicons name="desktop-outline" size={24} color={colors.primary} />
                    </View>
                    <View style={styles.textContainer}>
                      <BodyText style={styles.optionTitle}>Online</BodyText>
                      <SmallText style={styles.optionDescription}>
                        Join your session remotely
                      </SmallText>
                    </View>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: screenHeight * 0.5,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.primary,
  },
  closeButton: {
    padding: 4,
  },
  optionsContainer: {
    padding: 20,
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
