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

const ServiceSelectionModal = ({
  visible,
  onClose,
  services,
  selectedService,
  onSelectService,
  designation,
  isNewUser = false,
}) => {
  // Base filtering: match stance-booking online service rules and new vs repeat users
  const baseFilteredServices = (services || []).filter((service) => {
    // Must have online booking enabled
    if (!service.allowOnlineBooking) {
      return false;
    }

    // Only non-prepaid services in this flow
    if (service.isPrePaid) {
      return false;
    }

    // Must support online delivery
    if (!service.allowOnlineDelivery) {
      return false;
    }

    // Filter by new user vs repeat user
    if (isNewUser && !service.isNewUserService) {
      return false;
    }
    if (!isNewUser && service.isNewUserService) {
      return false;
    }

    return true;
  });

  // Apply designation filtering after base filtering (similar to stance-booking)
  const filteredServices = baseFilteredServices.filter((service) => {
    const serviceName = service.name?.toLowerCase() || '';
    const serviceDesignation = service.designation?.toLowerCase() || '';

    if (designation === 'Physiotherapist') {
      // Physiotherapy services typically include these keywords
      return (
        serviceName.includes('physiotherapy') ||
        serviceName.includes('physio') ||
        serviceName.includes('consultation') ||
        serviceName.includes('assessment') ||
        serviceDesignation.includes('physiotherapist') ||
        serviceDesignation === '' ||
        !serviceDesignation
      );
    } else if (designation === 'S&C Coach' || designation === 'SNC_Coach') {
      // S&C Coach services
      return (
        serviceName.includes('strength') ||
        serviceName.includes('conditioning') ||
        serviceName.includes('s&c') ||
        serviceName.includes('fitness') ||
        serviceName.includes('training') ||
        serviceDesignation.includes('s&c') ||
        serviceDesignation.includes('coach')
      );
    }
    return true;
  });

  const handleServiceSelect = (service) => {
    onSelectService(service);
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
                <H3Text style={styles.headerTitle}>Select Service</H3Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                  <Ionicons name="close" size={24} color={colors.primary} />
                </TouchableOpacity>
              </View>

              {/* Services List */}
              <ScrollView
                style={styles.servicesContainer}
                showsVerticalScrollIndicator={false}
              >
                {filteredServices.length === 0 ? (
                  <View style={styles.emptyContainer}>
                    <Ionicons name="calendar-outline" size={48} color={colors.secondary} />
                    <BodyText style={styles.emptyText}>
                      No services available for {designation}
                    </BodyText>
                  </View>
                ) : (
                  filteredServices.map((service) => {
                    const isSelected = selectedService?._id === service._id;
                    const price = service.price || 0;

                    return (
                      <TouchableOpacity
                        key={service._id}
                        style={[
                          styles.serviceCard,
                          isSelected && styles.serviceCardSelected,
                        ]}
                        onPress={() => handleServiceSelect(service)}
                        activeOpacity={0.7}
                      >
                        <View style={styles.serviceContent}>
                          <View style={styles.serviceInfo}>
                            <BodyText style={styles.serviceName}>{service.name}</BodyText>
                            <SmallText style={styles.serviceDetails}>
                              {service.duration} minutes • ₹{price}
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
  servicesContainer: {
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
  serviceCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  serviceCardSelected: {
    borderColor: '#DDFE71',
    backgroundColor: '#F7FEE7',
  },
  serviceContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceInfo: {
    flex: 1,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  serviceDetails: {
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

export default ServiceSelectionModal;
