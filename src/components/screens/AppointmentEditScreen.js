/* eslint-disable prettier/prettier */
import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { Card } from '../ui-atoms/Card';
import { H3Text, SmallText, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BottomSheet from '../ui-molecules/BottomSheet';
import { SessionTypeSelector } from '../ui-molecules/SessionTypeSelector';
import { VisitDetailsSelector } from '../ui-molecules/VisitDetailsSelector';
import {
  updateAppointment,
  createAppointment,
  rescheduleAppointment,
  getConsultants,
  getServices,
} from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

const AppointmentEditScreen = ({ navigation, route }) => {
  const { event, appointment, onUpdateSuccess } = route.params;

  // Original values for comparison
  const originalStartTime = event?.startTime;
  const originalEndTime = event?.endTime;
  const originalMedium = appointment?.medium;
  const originalConsultantId = appointment?.consultant?._id;
  const originalTreatmentId = appointment?.treatment?._id;
  const originalNotes = appointment?.notes || '';

  // Form state
  const [sessionType, setSessionType] = useState(
    appointment?.medium === 'ONLINE' ? 'online' : 'in-person',
  );
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    if (originalStartTime) {
      const date = new Date(originalStartTime);
      const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ];
      return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
    }
    return null;
  });
  const [notes, setNotes] = useState(originalNotes);
  const [selectedConsultant, setSelectedConsultant] = useState(appointment?.consultant || null);
  const [selectedService, setSelectedService] = useState(appointment?.treatment || null);
  const [timeSlots, setTimeSlots] = useState([]);

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consultants, setConsultants] = useState([]);
  const [services, setServices] = useState([]);
  const [isConsultantSheetVisible, setConsultantSheetVisible] = useState(false);
  const [isServiceSheetVisible, setServiceSheetVisible] = useState(false);
  const [isLoadingConsultants, setIsLoadingConsultants] = useState(false);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [consultantSearch, setConsultantSearch] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');

  // Center info
  const centerId = appointment?.center?._id;
  const centerName = appointment?.center?.name;

  // Check if date/time has changed (for reschedule)
  const hasDateTimeChanged = useMemo(() => {
    if (!selectedTime || !timeSlots.length) return false;
    const selectedSlot = timeSlots.find((slot) => slot.id === selectedTime);
    if (!selectedSlot) return false;

    // Compare start times
    const newStartTime = selectedSlot.startTime;
    return newStartTime !== originalStartTime;
  }, [selectedTime, timeSlots, originalStartTime]);

  // Check if any other field has changed
  const hasOtherChanges = useMemo(() => {
    const mediumChanged = (sessionType === 'online' ? 'ONLINE' : 'IN_PERSON') !== originalMedium;
    const consultantChanged = selectedConsultant?._id !== originalConsultantId;
    const treatmentChanged = selectedService?._id !== originalTreatmentId;
    const notesChanged = notes !== originalNotes;
    return mediumChanged || consultantChanged || treatmentChanged || notesChanged;
  }, [
    sessionType,
    selectedConsultant,
    selectedService,
    notes,
    originalMedium,
    originalConsultantId,
    originalTreatmentId,
    originalNotes,
  ]);

  // Determine button text
  const buttonText = hasDateTimeChanged ? 'Reschedule Appointment' : 'Update Appointment';
  const canSubmit = hasDateTimeChanged || hasOtherChanges;

  useEffect(() => {
    if (centerId) {
      fetchConsultants();
      fetchServices();
    }
  }, [centerId]);

  const fetchConsultants = async () => {
    try {
      setIsLoadingConsultants(true);
      const response = await getConsultants(centerId);
      if (response?.users?.data) {
        const actualConsultants = response.users.data.filter(
          (user) => user.userType === 'CONSULTANT',
        );
        setConsultants(actualConsultants);
      }
    } catch (error) {
      console.error('Error fetching consultants:', error);
    } finally {
      setIsLoadingConsultants(false);
    }
  };

  const fetchServices = async () => {
    try {
      setIsLoadingServices(true);
      const response = await getServices(centerId);
      if (response?.services) {
        setServices(response.services);
      }
    } catch (error) {
      console.error('Error fetching services:', error);
    } finally {
      setIsLoadingServices(false);
    }
  };

  const handleConsultantSelect = (consultant) => {
    setSelectedConsultant(consultant);
    setConsultantSheetVisible(false);
  };

  const handleServiceSelect = (service) => {
    setSelectedService(service);
    setServiceSheetVisible(false);
  };

  const handleSubmit = async () => {
    try {
      setIsSubmitting(true);

      if (hasDateTimeChanged) {
        // Reschedule: Create new appointment, then cancel old one
        const selectedSlot = timeSlots.find((slot) => slot.id === selectedTime);
        if (!selectedSlot) {
          Alert.alert('Error', 'Please select a valid time slot');
          return;
        }

        // Get user data for patient ID
        const userDataString = await AsyncStorage.getItem('userData');
        const userData = JSON.parse(userDataString);
        const patientId = userData?.user?._id;

        if (!patientId) {
          Alert.alert('Error', 'User data not found');
          return;
        }

        // Create new appointment input
        const newAppointmentInput = {
          patient: patientId,
          consultant: selectedConsultant?._id,
          treatment: selectedService?._id,
          medium: sessionType === 'online' ? 'ONLINE' : 'IN_PERSON',
          notes: notes,
          center: centerId,
          event: {
            startTime: selectedSlot.startTime,
            endTime: selectedSlot.endTime,
          },
        };

        console.log('Creating new appointment for reschedule:', newAppointmentInput);

        // Create new appointment
        const createResult = await createAppointment(newAppointmentInput);
        const newAppointmentId = createResult?.createAppointment?._id;

        if (!newAppointmentId) {
          throw new Error('Failed to create new appointment');
        }

        // Link old and new appointments
        await rescheduleAppointment(appointment._id, newAppointmentId);

        Alert.alert('Success', 'Appointment rescheduled successfully', [
          {
            text: 'OK',
            onPress: () => {
              onUpdateSuccess?.();
              navigation.goBack();
            },
          },
        ]);
      } else {
        // Simple update (no date change)
        const updateInput = {
          medium: sessionType === 'online' ? 'ONLINE' : 'IN_PERSON',
          notes: notes,
        };

        if (selectedConsultant?._id !== originalConsultantId) {
          updateInput.consultant = selectedConsultant?._id;
        }

        if (selectedService?._id !== originalTreatmentId) {
          updateInput.treatment = selectedService?._id;
        }

        console.log('Updating appointment:', appointment._id, updateInput);

        await updateAppointment(appointment._id, updateInput);

        Alert.alert('Success', 'Appointment updated successfully', [
          {
            text: 'OK',
            onPress: () => {
              onUpdateSuccess?.();
              navigation.goBack();
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Error updating/rescheduling appointment:', error);
      Alert.alert('Error', 'Failed to update appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Edit Appointment" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ padding: 20 }}>
          {/* Session Type */}
          <View style={[twStyles['mb-32']]}>
            <SessionTypeSelector sessionType={sessionType} onSessionTypeChange={setSessionType} />
          </View>

          {/* Session Details */}
          <View style={[twStyles['mb-32']]}>
            <H3Text style={{ marginBottom: 16, fontFamily: fonts.dmSans.bold }}>
              Session Details
            </H3Text>

            {/* Center (Read-only) */}
            <Card style={{ padding: 16, marginBottom: 12, opacity: 0.7 }}>
              <View style={[twStyles.row, twStyles['items-center'], twStyles['justify-between']]}>
                <View style={{ flex: 1 }}>
                  <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>Center</SmallText>
                  <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                    {centerName || 'Unknown Center'}
                  </BodyText>
                </View>
                <Ionicons name="lock-closed" size={16} color={colors.tertiary} />
              </View>
            </Card>

            {/* Consultant */}
            <Card style={{ padding: 16, marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => setConsultantSheetVisible(true)}
                disabled={isLoadingConsultants}
              >
                <View style={[twStyles.row, twStyles['items-center'], twStyles['justify-between']]}>
                  <View style={{ flex: 1 }}>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>
                      Consultant
                    </SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {isLoadingConsultants
                        ? 'Loading...'
                        : selectedConsultant
                          ? `${selectedConsultant.profileData?.firstName || ''} ${selectedConsultant.profileData?.lastName || ''}`.trim() ||
                            'Unknown'
                          : 'Select Consultant'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>

            {/* Service */}
            <Card style={{ padding: 16, marginBottom: 12 }}>
              <TouchableOpacity
                onPress={() => setServiceSheetVisible(true)}
                disabled={isLoadingServices}
              >
                <View style={[twStyles.row, twStyles['items-center'], twStyles['justify-between']]}>
                  <View style={{ flex: 1 }}>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>
                      Service
                    </SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {isLoadingServices ? 'Loading...' : selectedService?.name || 'Select Service'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>

            {/* Notes */}
            <Card style={{ padding: 16 }}>
              <SmallText style={{ color: colors.tertiary, marginBottom: 8 }}>
                Notes (Optional)
              </SmallText>
              <TextInput
                style={{
                  fontFamily: fonts.dmSans.regular,
                  fontSize: 14,
                  color: colors.primary,
                  minHeight: 60,
                  textAlignVertical: 'top',
                }}
                placeholder="Add any notes for this appointment..."
                placeholderTextColor={colors.tertiary}
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
              />
            </Card>
          </View>

          {/* Date/Time Selection */}
          <View style={[twStyles['mb-24']]}>
            <H3Text style={{ marginBottom: 16, fontFamily: fonts.dmSans.bold }}>Date & Time</H3Text>

            {hasDateTimeChanged && (
              <Card style={{ padding: 12, marginBottom: 16, backgroundColor: colors.accent }}>
                <View style={[twStyles.row, twStyles['items-center']]}>
                  <Ionicons
                    name="information-circle"
                    size={20}
                    color={colors.primary}
                    style={{ marginRight: 8 }}
                  />
                  <BodyText style={{ color: colors.primary, flex: 1, fontSize: 13 }}>
                    Changing date/time will reschedule this appointment (cancel old & create new)
                  </BodyText>
                </View>
              </Card>
            )}

            <VisitDetailsSelector
              key={`${centerId}-${selectedConsultant?._id || 'any'}-${sessionType}`}
              onDateSelect={(date) => setSelectedDate(date)}
              selectedTime={selectedTime}
              onTimeSelect={(timeSlot) => setSelectedTime(timeSlot.id)}
              onTimeSlotsUpdate={setTimeSlots}
              selectedCenterId={centerId}
              selectedConsultantId={selectedConsultant?._id}
              selectedServiceId={selectedService?._id}
              initialSelectedDate={selectedDate}
              deliveryMode={sessionType === 'online' ? 'ONLINE' : 'IN_PERSON'}
            />
          </View>
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 16,
          paddingVertical: 12,
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
        }}
      >
        {hasDateTimeChanged ? (
          <TouchableOpacity
            onPress={handleSubmit}
            disabled={isSubmitting || !canSubmit}
            style={{
              backgroundColor: isSubmitting || !canSubmit ? colors.disabled : colors.info,
              borderRadius: 10,
              paddingVertical: 14,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={colors.primary} />
            ) : (
              <BodyText
                style={{ color: colors.primary, fontFamily: fonts.dmSans.semi, fontSize: 16 }}
              >
                Reschedule Appointment
              </BodyText>
            )}
          </TouchableOpacity>
        ) : (
          <PrimaryButton
            title={isSubmitting ? 'Updating...' : 'Update Appointment'}
            onPress={handleSubmit}
            disabled={isSubmitting || !canSubmit}
          />
        )}
      </View>

      {/* Consultant Bottom Sheet */}
      <BottomSheet
        isVisible={isConsultantSheetVisible}
        onClose={() => {
          setConsultantSheetVisible(false);
          setConsultantSearch('');
        }}
        title="Select Consultant"
      >
        <View style={{ flex: 1 }}>
          <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                fontFamily: fonts.dmSans.regular,
              }}
              placeholder="Search consultants..."
              value={consultantSearch}
              onChangeText={setConsultantSearch}
            />
          </View>

          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            <View style={{ padding: 16 }}>
              {consultants.length === 0 ? (
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <BodyText>No consultants available</BodyText>
                </View>
              ) : (
                consultants
                  .filter((consultant) => {
                    const fullName =
                      `${consultant.profileData?.firstName || ''} ${consultant.profileData?.lastName || ''}`.trim();
                    return fullName.toLowerCase().includes(consultantSearch.toLowerCase());
                  })
                  .map((consultant) => {
                    const fullName =
                      `${consultant.profileData?.firstName || ''} ${consultant.profileData?.lastName || ''}`.trim() ||
                      'Unknown';
                    return (
                      <TouchableOpacity
                        key={consultant._id}
                        onPress={() => handleConsultantSelect(consultant)}
                        style={[
                          twStyles.row,
                          twStyles['items-center'],
                          twStyles['justify-between'],
                          {
                            paddingVertical: 16,
                            borderBottomWidth: 1,
                            borderBottomColor: colors.border,
                          },
                        ]}
                      >
                        <View>
                          <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                            {fullName}
                          </BodyText>
                          <SmallText style={{ color: colors.tertiary, marginTop: 4 }}>
                            {consultant.userType}
                          </SmallText>
                        </View>
                        {selectedConsultant?._id === consultant._id && (
                          <Ionicons name="checkmark" size={20} color={colors.primary} />
                        )}
                      </TouchableOpacity>
                    );
                  })
              )}
            </View>
          </ScrollView>
        </View>
      </BottomSheet>

      {/* Service Bottom Sheet */}
      <BottomSheet
        isVisible={isServiceSheetVisible}
        onClose={() => {
          setServiceSheetVisible(false);
          setServiceSearch('');
        }}
        title="Select Service"
      >
        <View style={{ flex: 1 }}>
          <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                fontFamily: fonts.dmSans.regular,
              }}
              placeholder="Search services..."
              value={serviceSearch}
              onChangeText={setServiceSearch}
            />
          </View>

          <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>
            <View style={{ padding: 16 }}>
              {services.length === 0 ? (
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <BodyText>No services available</BodyText>
                </View>
              ) : (
                services
                  .filter((service) =>
                    service.name.toLowerCase().includes(serviceSearch.toLowerCase()),
                  )
                  .map((service) => (
                    <TouchableOpacity
                      key={service._id}
                      onPress={() => handleServiceSelect(service)}
                      style={[
                        twStyles.row,
                        twStyles['items-center'],
                        twStyles['justify-between'],
                        {
                          paddingVertical: 16,
                          borderBottomWidth: 1,
                          borderBottomColor: colors.border,
                        },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                          {service.name}
                        </BodyText>
                        <SmallText
                          style={{
                            color: colors.primary,
                            fontFamily: fonts.dmSans.bold,
                            marginTop: 4,
                          }}
                        >
                          ₹{service.price || 0}
                        </SmallText>
                        {service.duration && (
                          <SmallText style={{ color: colors.tertiary, marginTop: 2 }}>
                            {service.duration} mins
                          </SmallText>
                        )}
                      </View>
                      {selectedService?._id === service._id && (
                        <Ionicons name="checkmark" size={20} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  ))
              )}
            </View>
          </ScrollView>
        </View>
      </BottomSheet>
    </GradientLayout>
  );
};

export default AppointmentEditScreen;
