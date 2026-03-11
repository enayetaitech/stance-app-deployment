import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { H2Text, H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';
import { executeQuery } from '../../../utils/network';
import { GET_ONLINE_SERVICES, GET_APPOINTMENTS_SAFE } from '../../../utils/queries';
import ServiceSelectionModal from './ServiceSelectionModal';

const CONSULTANT_TYPES = [
  { id: 'physiotherapist', label: 'Physiotherapist', value: 'Physiotherapist' },
  { id: 'snc_coach', label: 'S&C Coach', value: 'SNC_Coach' },
];

const ServiceSelectionStep = ({ onServiceSelect, onBack }) => {
  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedConsultantType, setSelectedConsultantType] = useState('Physiotherapist');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [isNewUser, setIsNewUser] = useState(true); // Default to new user, will check appointments

  useEffect(() => {
    loadServices();
    checkIfNewUser();
  }, []);

  const checkIfNewUser = async () => {
    try {
      // If explicitly marked as repeat, trust it and return early
      const storedType = await AsyncStorage.getItem('booking-user-type');
      if (storedType === 'repeat') {
        setIsNewUser(false);
        return;
      }
      // For 'new' or unset, always verify against actual appointments
      // (user may have completed their first booking and status is now ACTIVE)
    } catch (storageError) {
      console.log('Error reading booking-user-type from AsyncStorage:', storageError);
    }

    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (!userDataString) {
        setIsNewUser(true);
        return;
      }

      const userData = JSON.parse(userDataString);
      const patientId = userData?.user?._id;

      if (!patientId) {
        setIsNewUser(true);
        return;
      }

      // Always check actual appointments to determine current user status
      const currentDate = new Date();
      const startDate = new Date(
        currentDate.getFullYear() - 20,
        currentDate.getMonth(),
        currentDate.getDate(),
      );
      const endDate = new Date(
        currentDate.getFullYear() + 20,
        currentDate.getMonth(),
        currentDate.getDate(),
      );

      const payload = {
        filter: {
          startDate: startDate.getTime(),
          endDate: endDate.getTime(),
          eventType: 'APPOINTMENT',
          attendees: [patientId],
        },
        pagination: {
          limit: 1,
        },
      };

      const data = await executeQuery(GET_APPOINTMENTS_SAFE, payload, { isPublicQuery: true });

      const hasAppointments = data?.events?.data && data.events.data.length > 0;
      if (hasAppointments) {
        // User has prior appointments — update AsyncStorage to keep it in sync
        await AsyncStorage.setItem('booking-user-type', 'repeat');
      }
      setIsNewUser(!hasAppointments);
    } catch (err) {
      console.error('Error checking user status:', err);
      setIsNewUser(true);
    }
  };

  // Reset selected service when consultant type changes
  useEffect(() => {
    setSelectedService(null);
  }, [selectedConsultantType]);

  const loadServices = async () => {
    try {
      setLoading(true);
      setError(null);

      let variables = { centerId: null };

      try {
        const storedCenterId = await AsyncStorage.getItem('centerId');
        if (storedCenterId) {
          variables = { centerId: [storedCenterId] };
        }
      } catch (storageError) {
        console.log('Error reading centerId from AsyncStorage, using null:', storageError);
      }

      const data = await executeQuery(GET_ONLINE_SERVICES, variables);

      if (data?.services) {
        // Filter for online services
        const onlineServices = data.services.filter(
          (service) =>
            service.allowOnlineBooking === true &&
            service.allowOnlineDelivery === true &&
            service.isPrePaid !== true,
        );
        setServices(onlineServices);
      }
    } catch (err) {
      console.error('Error loading services:', err);
      setError('Failed to load services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleConsultantTypePress = (type) => {
    setSelectedConsultantType(type.value);
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
  };

  const handleContinue = () => {
    if (selectedService) {
      onServiceSelect(selectedService, selectedConsultantType, isNewUser);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <BodyText style={styles.loadingText}>Loading services...</BodyText>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.danger} />
        <BodyText style={styles.errorText}>{error}</BodyText>
        <PrimaryButton title="Retry" onPress={loadServices} style={styles.retryButton} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.headerSection}>
          <H2Text style={styles.welcomeText}>Welcome!</H2Text>
          <BodyText style={styles.subtitleText}>Book your online session</BodyText>
        </View>

        {/* Consultant Type Section */}
        <View style={styles.section}>
          <H3Text style={styles.sectionTitle}>Consultant Type</H3Text>
          <SmallText style={styles.sectionSubtitle}>Choose the type of consultant</SmallText>

          <View style={styles.consultantTypeContainer}>
            {CONSULTANT_TYPES.filter((type) => {
              // For new users, only show Physiotherapist option
              if (isNewUser) {
                return type.value === 'Physiotherapist';
              }
              // For existing users, show all options
              return true;
            }).map((type) => {
              const isSelected = selectedConsultantType === type.value;
              return (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.consultantTypeButton,
                    isSelected && styles.consultantTypeButtonSelected,
                  ]}
                  onPress={() => handleConsultantTypePress(type)}
                  activeOpacity={0.7}
                >
                  <BodyText
                    style={[
                      styles.consultantTypeText,
                      isSelected && styles.consultantTypeTextSelected,
                    ]}
                  >
                    {type.label}
                  </BodyText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Service Selection Section */}
        <View style={styles.section}>
          <H3Text style={styles.sectionTitle}>Service</H3Text>
          <SmallText style={styles.sectionSubtitle}>Choose the service you need</SmallText>

          <TouchableOpacity
            style={styles.serviceDropdown}
            onPress={() => setShowServiceModal(true)}
            activeOpacity={0.7}
          >
            <View style={styles.serviceDropdownContent}>
              {selectedService ? (
                <View style={styles.selectedServiceInfo}>
                  <BodyText style={styles.selectedServiceName}>{selectedService.name}</BodyText>
                  <SmallText style={styles.selectedServiceDetails}>
                    {selectedService.duration} minutes • ₹{selectedService.price || 0}
                  </SmallText>
                </View>
              ) : (
                <BodyText style={styles.placeholderText}>Select a service</BodyText>
              )}
              <Ionicons name="chevron-down" size={20} color={colors.secondary} />
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <PrimaryButton title="Continue" onPress={handleContinue} disabled={!selectedService} />
      </View>

      {/* Service Selection Modal */}
      <ServiceSelectionModal
        visible={showServiceModal}
        onClose={() => setShowServiceModal(false)}
        services={services}
        selectedService={selectedService}
        onSelectService={handleServiceSelect}
        designation={selectedConsultantType}
        isNewUser={isNewUser}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: colors.secondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 12,
    color: colors.danger,
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    width: 120,
  },
  headerSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    marginBottom: 24,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  subtitleText: {
    fontSize: 14,
    color: colors.secondary,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: colors.secondary,
    marginBottom: 16,
  },
  consultantTypeContainer: {
    flexDirection: 'row',
  },
  consultantTypeButton: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: colors.white,
    alignItems: 'center',
    marginRight: 12,
  },
  consultantTypeButtonSelected: {
    borderColor: '#DDFE71',
    backgroundColor: '#F7FEE7',
  },
  consultantTypeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.secondary,
  },
  consultantTypeTextSelected: {
    color: colors.primary,
  },
  serviceDropdown: {
    backgroundColor: colors.white,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    padding: 16,
  },
  serviceDropdownContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectedServiceInfo: {
    flex: 1,
  },
  selectedServiceName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  selectedServiceDetails: {
    fontSize: 14,
    color: colors.secondary,
  },
  placeholderText: {
    fontSize: 16,
    color: colors.secondary,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    padding: 16,
    paddingBottom: 32,
  },
});

export default ServiceSelectionStep;
