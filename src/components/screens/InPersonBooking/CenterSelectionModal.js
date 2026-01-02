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

const CenterSelectionModal = ({
  visible,
  onClose,
  centers,
  selectedCenter,
  onSelectCenter,
}) => {
  const handleCenterSelect = (center) => {
    onSelectCenter(center);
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
                <H3Text style={styles.headerTitle}>Select Location</H3Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {/* Centers List */}
              <ScrollView
                style={styles.centersContainer}
                showsVerticalScrollIndicator={false}
              >
                {centers.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="location-outline" size={48} color={colors.secondary} />
                    <BodyText style={styles.emptyText}>No centers available</BodyText>
                  </View>
                ) : (
                  centers.map((center) => {
                    const isSelected = selectedCenter?._id === center._id;
                    const addressParts = [];
                    if (center.address?.street) addressParts.push(center.address.street);
                    if (center.address?.city) addressParts.push(center.address.city);
                    if (center.address?.state) addressParts.push(center.address.state);
                    const fullAddress = addressParts.join(', ');

                    return (
                      <TouchableOpacity
                        key={center._id}
                        style={[
                          styles.centerCard,
                          isSelected && styles.centerCardSelected,
                        ]}
                        onPress={() => handleCenterSelect(center)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.centerContent}>
                          <View style={styles.iconContainer}>
                            <Ionicons name="location" size={20} color="#16A34A" />
                          </View>
                          <View style={styles.centerInfo}>
                            <BodyText style={styles.centerName}>{center.name}</BodyText>
                            {fullAddress ? (
                              <SmallText style={styles.centerAddress}>{fullAddress}</SmallText>
                            ) : (
                              <SmallText style={styles.centerAddress}>
                                {center.location || 'Location not specified'}
                              </SmallText>
                            )}
                          </View>
                          {isSelected && (
                            <View style={styles.checkmarkContainer}>
                              <Ionicons name="checkmark" size={16} color={colors.primary} />
                            </View>
                          )}
                        </View>
                      </TouchableOpacity>
                    );
                  })
                )}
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
    maxHeight: screenHeight * 0.7,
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
  centersContainer: {
    padding: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    marginTop: 12,
    color: colors.secondary,
    textAlign: 'center',
  },
  centerCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  centerCardSelected: {
    borderColor: '#DDFE71',
    backgroundColor: '#F7FEE7',
  },
  centerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  centerInfo: {
    flex: 1,
  },
  centerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  centerAddress: {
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

export default CenterSelectionModal;
