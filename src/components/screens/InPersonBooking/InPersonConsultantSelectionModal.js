import React from 'react';
import {
  View,
  Modal,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { colors } from '../../../theme/colors';

const { height: screenHeight } = Dimensions.get('window');

const InPersonConsultantSelectionModal = ({
  visible,
  onClose,
  consultants,
  selectedConsultant,
  onSelectConsultant,
}) => {
  const handleConsultantSelect = (consultant) => {
    onSelectConsultant(consultant);
    onClose();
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
                <H3Text style={styles.headerTitle}>Select preferred consultant</H3Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {/* Consultants List */}
              <ScrollView
                style={styles.consultantsContainer}
                showsVerticalScrollIndicator={false}
              >
                {/* Any Available Option */}
                <TouchableOpacity
                  style={[
                    styles.consultantCard,
                    selectedConsultant === null && styles.consultantCardSelected,
                  ]}
                  onPress={() => handleConsultantSelect(null)}
                  activeOpacity={0.7}
                >
                  <View style={styles.consultantContent}>
                    <View style={styles.avatarContainer}>
                      <Ionicons name="person-outline" size={20} color="#9333EA" />
                    </View>
                    <View style={styles.consultantInfo}>
                      <BodyText style={styles.consultantName}>Any available</BodyText>
                      <SmallText style={styles.consultantDesignation}>
                        First available consultant for your session
                      </SmallText>
                    </View>
                    {selectedConsultant === null && (
                      <View style={styles.checkmarkContainer}>
                        <Ionicons name="checkmark" size={16} color={colors.primary} />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>

                {/* Individual Consultants */}
                {consultants.map((consultant) => {
                  const isSelected = selectedConsultant?.consultantId === consultant.consultantId;

                  return (
                    <TouchableOpacity
                      key={consultant.consultantId}
                      style={[
                        styles.consultantCard,
                        isSelected && styles.consultantCardSelected,
                      ]}
                      onPress={() => handleConsultantSelect(consultant)}
                      activeOpacity={0.7}
                    >
                      <View style={styles.consultantContent}>
                        <View style={styles.avatarContainer}>
                          <Ionicons name="person-outline" size={20} color="#9333EA" />
                        </View>
                        <View style={styles.consultantInfo}>
                          <BodyText style={styles.consultantName}>
                            {consultant.consultantName}
                          </BodyText>
                          <SmallText style={styles.consultantDesignation}>
                            {consultant.designation || 'Physiotherapist'}
                          </SmallText>
                        </View>
                        {isSelected && (
                          <View style={styles.checkmarkContainer}>
                            <Ionicons name="checkmark" size={16} color={colors.primary} />
                          </View>
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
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
    maxHeight: screenHeight * 0.6,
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
  consultantsContainer: {
    padding: 20,
  },
  consultantCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  consultantCardSelected: {
    borderColor: '#DDFE71',
    backgroundColor: '#F7FEE7',
  },
  consultantContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F3E8FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  consultantInfo: {
    flex: 1,
  },
  consultantName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  consultantDesignation: {
    fontSize: 14,
    color: colors.secondary,
  },
  checkmarkContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#DDFE71',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
});

export default InPersonConsultantSelectionModal;
