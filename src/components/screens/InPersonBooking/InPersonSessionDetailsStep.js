import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { H2Text, H3Text, BodyText, SmallText } from '../../ui-atoms/Typography';
import { PrimaryButton } from '../../ui-atoms/Buttons';
import { colors } from '../../../theme/colors';
import { executeQuery } from '../../../utils/network';
import { GET_CENTERS_QUERY, GET_SERVICES, GET_APPOINTMENTS_SAFE } from '../../../utils/queries';
import CenterSelectionModal from './CenterSelectionModal';
import InPersonServiceSelectionModal from './InPersonServiceSelectionModal';

const CONSULTANT_TYPES = [
  { id: 'physiotherapist', label: 'Physiotherapist', value: 'Physiotherapist' },
  { id: 'snc_coach', label: 'S&C Coach', value: 'S&C Coach' },
];

const InPersonSessionDetailsStep = ({ patientId, organizationId, onContinue, onBack }) => {
  const [centers, setCenters] = useState([]);
  const [services, setServices] = useState([]);
  const [selectedCenter, setSelectedCenter] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [selectedConsultantType, setSelectedConsultantType] = useState('Physiotherapist');
  const [loadingCenters, setLoadingCenters] = useState(true);
  const [loadingServices, setLoadingServices] = useState(false);
  const [error, setError] = useState(null);
  const [isNewUser, setIsNewUser] = useState(true); // Default to new user, will check appointments

  // Modal states
  const [showCenterModal, setShowCenterModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);

  useEffect(() => {
    loadCenters();
  }, []);

  useEffect(() => {
    checkIfNewUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [patientId]);

  // Load services when center changes
  useEffect(() => {
    if (selectedCenter) {
      loadServices(selectedCenter._id);
    }
  }, [selectedCenter]);

  // Reset service when consultant type changes
  useEffect(() => {
    setSelectedService(null);
  }, [selectedConsultantType]);

  const checkIfNewUser = async () => {
    try {
      // Prefer explicit classification set during phone verification
      const storedType = await AsyncStorage.getItem('booking-user-type');
      if (storedType === 'repeat') {
        setIsNewUser(false);
        return;
      }
      if (storedType === 'new') {
        setIsNewUser(true);
        return;
      }
    } catch (storageError) {
      console.log('Error reading booking-user-type from AsyncStorage:', storageError);
      // Fallback to API-based check below
    }

    if (!patientId) {
      setIsNewUser(true);
      return;
    }

    try {
      // Fallback: infer from previous appointments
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

      const data = await executeQuery(GET_APPOINTMENTS_SAFE, payload, { skipAuth: true });

      const hasAppointments = data?.events?.data && data.events.data.length > 0;
      setIsNewUser(!hasAppointments);
    } catch (err) {
      console.error('Error checking user status:', err);
      setIsNewUser(true);
    }
  };

  const loadCenters = async () => {
    try {
      setLoadingCenters(true);
      setError(null);

      const data = await executeQuery(GET_CENTERS_QUERY, {}, { isPublicQuery: true });

      if (data?.centers) {
        // Filter for in-person centers (isOnline = true means the center is active for booking)
        const inPersonCenters = data.centers.filter((center) => center.isOnline === true);
        setCenters(inPersonCenters);
      }
    } catch (err) {
      console.error('Error loading centers:', err);
      setError('Failed to load centers. Please try again.');
    } finally {
      setLoadingCenters(false);
    }
  };

  const loadServices = async (centerId) => {
    try {
      setLoadingServices(true);

      const data = await executeQuery(
        GET_SERVICES,
        { centerId: [centerId] },
        { isPublicQuery: true },
      );

      if (data?.services) {
        setServices(data.services);
      }
    } catch (err) {
      console.error('Error loading services:', err);
    } finally {
      setLoadingServices(false);
    }
  };

  const handleConsultantTypePress = (type) => {
    setSelectedConsultantType(type.value);
  };

  const handleCenterSelect = (center) => {
    setSelectedCenter(center);
    setSelectedService(null); // Reset service when center changes
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
  };

  const handleContinue = () => {
    if (!selectedCenter || !selectedService) return;

    // Convert designation for backend
    const backendDesignation =
      selectedConsultantType === 'S&C Coach' ? 'SNC_Coach' : selectedConsultantType;

    // Format full address for email
    const centerAddress = selectedCenter.address
      ? [selectedCenter.address.street, selectedCenter.address.city, selectedCenter.address.state, selectedCenter.address.zip]
          .filter(Boolean)
          .join(', ')
      : '';

    onContinue({
      centerId: selectedCenter._id,
      centerName: selectedCenter.name,
      centerAddress: centerAddress || undefined,
      centerPhone: selectedCenter.phone || '',
      centerLocation: selectedCenter.location || '',
      serviceId: selectedService._id,
      serviceName: selectedService.name,
      serviceDuration: selectedService.duration,
      servicePrice: selectedService.bookingAmount || selectedService.price || 0,
      designation: backendDesignation,
      isNewUser: isNewUser,
    });
  };

  const canProceed = selectedCenter && selectedService;

  if (loadingCenters) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <BodyText style={styles.loadingText}>Loading centers...</BodyText>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.danger} />
        <BodyText style={styles.errorText}>{error}</BodyText>
        <PrimaryButton title="Retry" onPress={loadCenters} style={styles.retryButton} />
      </View>
    );
  }

  // Get address display
  const getAddressDisplay = (center) => {
    if (!center?.address) return 'Select your preferred location';
    const parts = [];
    if (center.address.street) parts.push(center.address.street);
    if (center.address.city) parts.push(center.address.city);
    if (center.address.state) parts.push(center.address.state);
    return parts.length > 0 ? parts.join(', ') : 'Location selected';
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Welcome Section */}
        <View style={styles.headerSection}>
          <H2Text style={styles.welcomeText}>Welcome!</H2Text>
          <BodyText style={styles.subtitleText}>Book your in-person session</BodyText>
        </View>

        {/* Location Section */}
        <View style={styles.section}>
          <H3Text style={styles.sectionTitle}>Location</H3Text>
          <SmallText style={styles.sectionSubtitle}>Select your preferred location</SmallText>

          <TouchableOpacity
            style={[styles.selectionCard, selectedCenter && styles.selectionCardSelected]}
            onPress={() => setShowCenterModal(true)}
            activeOpacity={0.7}
          >
            <View style={styles.selectionContent}>
              <View style={styles.iconContainer}>
                <Ionicons name="location" size={20} color="#16A34A" />
              </View>
              <View style={styles.selectionInfo}>
                <BodyText style={styles.selectionTitle}>
                  {selectedCenter?.name || 'Tap to choose center'}
                </BodyText>
                <SmallText style={styles.selectionSubtitle2}>
                  {getAddressDisplay(selectedCenter)}
                </SmallText>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.secondary} />
            </View>
          </TouchableOpacity>
        </View>

        {/* Consultant Type Section */}
        <View style={styles.section}>
          <H3Text style={styles.sectionTitle}>Consultant Type</H3Text>
          <SmallText style={styles.sectionSubtitle}>
            Select the type of consultant you need
          </SmallText>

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
            style={[
              styles.selectionCard,
              selectedService && styles.selectionCardSelected,
              !selectedCenter && styles.selectionCardDisabled,
            ]}
            onPress={() => {
              if (selectedCenter) {
                setShowServiceModal(true);
              }
            }}
            activeOpacity={selectedCenter ? 0.7 : 1}
            disabled={!selectedCenter}
          >
            <View style={styles.selectionContent}>
              <View style={styles.selectionInfo}>
                {selectedService ? (
                  <>
                    <BodyText style={styles.selectionTitle}>{selectedService.name}</BodyText>
                    <SmallText style={styles.selectionSubtitle2}>
                      {selectedService.duration} minutes • ₹
                      {selectedService.bookingAmount || selectedService.price || 0}
                    </SmallText>
                  </>
                ) : (
                  <>
                    <BodyText style={styles.selectionTitle}>Select a service</BodyText>
                    <SmallText style={styles.selectionSubtitle2}>
                      {!selectedCenter
                        ? 'Please select a location first'
                        : 'Tap to choose a service'}
                    </SmallText>
                  </>
                )}
              </View>
              <Ionicons
                name="chevron-forward"
                size={20}
                color={!selectedCenter ? '#D1D5DB' : colors.secondary}
              />
            </View>
          </TouchableOpacity>

          {loadingServices && (
            <View style={styles.loadingServicesContainer}>
              <ActivityIndicator size="small" color={colors.primary} />
              <SmallText style={styles.loadingServicesText}>Loading services...</SmallText>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <PrimaryButton title="Continue" onPress={handleContinue} disabled={!canProceed} />
      </View>

      {/* Modals */}
      <CenterSelectionModal
        visible={showCenterModal}
        onClose={() => setShowCenterModal(false)}
        centers={centers}
        selectedCenter={selectedCenter}
        onSelectCenter={handleCenterSelect}
      />

      <InPersonServiceSelectionModal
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginBottom: 16,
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
  selectionCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    padding: 16,
  },
  selectionCardSelected: {
    borderColor: '#DDFE71',
  },
  selectionCardDisabled: {
    opacity: 0.5,
  },
  selectionContent: {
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
  selectionInfo: {
    flex: 1,
  },
  selectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 2,
  },
  selectionSubtitle2: {
    fontSize: 14,
    color: colors.secondary,
  },
  consultantTypeContainer: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  consultantTypeButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  consultantTypeButtonSelected: {
    backgroundColor: '#DDFE71',
  },
  consultantTypeText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.secondary,
  },
  consultantTypeTextSelected: {
    color: colors.primary,
  },
  loadingServicesContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  loadingServicesText: {
    marginLeft: 8,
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

export default InPersonSessionDetailsStep;
