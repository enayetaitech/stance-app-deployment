import React, { useState, useEffect } from 'react';
import { View, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { ContentContainer, Card } from '../ui-atoms/Card';
import { H3Text, SmallText, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BottomSheet from '../ui-molecules/BottomSheet';
import LocationSelector from '../ui-molecules/LocationSelector';
import { SessionTypeSelector } from '../ui-molecules/SessionTypeSelector';
import { SessionDetailsSelector } from '../ui-molecules/SessionDetailsSelector';
import { getCenters, createAppointment, getConsultants, getServices } from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VisitDetailsSelector } from '../ui-molecules/VisitDetailsSelector';
import { Ionicons } from '@expo/vector-icons';

const BookAppointmentScreen = ({ navigation }) => {
  const [sessionType, setSessionType] = useState('in-person');
  const [selectedTime, setSelectedTime] = useState(null);
  const [location, setLocation] = useState('');
  const [isLocationSheetVisible, setLocationSheetVisible] = useState(false);
  const [centers, setCenters] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${days[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]}`;
  });
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [patientCenter, setPatientCenter] = useState(null);
  const [selectedCenterId, setSelectedCenterId] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [services, setServices] = useState([]);
  const [consultants, setConsultants] = useState([]);
  const [isServiceSheetVisible, setServiceSheetVisible] = useState(false);
  const [isConsultantSheetVisible, setConsultantSheetVisible] = useState(false);
  const [isCenterSheetVisible, setCenterSheetVisible] = useState(false);
  const [isLoadingConsultants, setIsLoadingConsultants] = useState(false);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [shouldLoadSlots, setShouldLoadSlots] = useState(false);

  useEffect(() => {
    loadPatientCenter();
  }, []);

  useEffect(() => {
    if (patientCenter) {
      fetchCenters();
      fetchInitialData();
    }
  }, [patientCenter]);

  useEffect(() => {
    console.log('🔄 === CONSULTANTS STATE CHANGED ===');
    console.log('📊 New consultants length:', consultants.length);
    console.log('📋 New consultants array:', consultants);
  }, [consultants]);

  const loadPatientCenter = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (userDataString) {
        const userData = JSON.parse(userDataString);
        const centers = userData.user?.profileData?.centers;
        if (centers && centers.length > 0) {
          const centerData = centers[0];
          const centerIdValue = typeof centerData === 'string' ? centerData : centerData._id;
          const centerName = typeof centerData === 'object' ? centerData.name : null;
          
          setPatientCenter(centerIdValue);
          setSelectedCenterId(centerIdValue);
          
          if (centerName) {
            setLocation(String(centerName));
          }
        }
      }
    } catch (error) {
      console.log('Error loading patient center:', error);
    }
  };

  const fetchCenters = async () => {
    try {
      setIsLoading(true);
      const response = await getCenters();
      setCenters(response.centers);
      
      if (response.centers.length > 0 && patientCenter) {
        // Find patient's center
        const patientCenterData = response.centers.find(c => c._id === patientCenter);
        if (patientCenterData && !location) {
          setLocation(String(patientCenterData.name || ''));
        }
      }
    } catch (error) {
      console.error('Error fetching centers:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchInitialData = async () => {
    try {
      if (selectedCenterId) {
        console.log('📍 Fetching consultants for center:', selectedCenterId);
        setIsLoadingConsultants(true);
        const consultantsResponse = await getConsultants(selectedCenterId);
        console.log('👨⚕️ Consultants response:', consultantsResponse);
        console.log('👨⚕️ Response data length:', consultantsResponse.users?.data?.length);
        
        if (consultantsResponse.users && consultantsResponse.users.data && consultantsResponse.users.data.length > 0) {
          // Filter for actual consultants
          const actualConsultants = consultantsResponse.users.data.filter(user => 
            user.userType === 'CONSULTANT'
          );
          console.log('👨⚕️ Filtered consultants:', actualConsultants.length);
          
          setConsultants(actualConsultants);
          
          // Don't auto-select consultant, but load slots for all consultants in center
          console.log('🎯 Loading slots for all consultants in center');
          setShouldLoadSlots(true);
        } else {
          console.log('⚠️ No consultants found in initial response');
          setConsultants([]);
        }
        setIsLoadingConsultants(false);
      }
    } catch (error) {
      console.error('❌ Error fetching initial data:', error);
      setConsultants([]);
      setIsLoadingConsultants(false);
    }
  };

  const handleLocationSelect = (locationName) => {
    console.log('🏥 Center selected:', locationName);
    setLocation(String(locationName || ''));
    const selectedCenter = centers.find(center => center.name === locationName);
    if (selectedCenter) {
      setSelectedCenterId(selectedCenter._id);
      setSelectedConsultant(null);
      setSelectedService(null);
      setConsultants([]);
      setServices([]);
      setShouldLoadSlots(false);
      
      console.log('🚀 Starting consultant fetch for center:', selectedCenter._id, 'name:', locationName);
      fetchConsultantsForCenter(selectedCenter._id);
    }
    setCenterSheetVisible(false);
  };

  const fetchConsultantsForCenter = async (centerId) => {
    try {
      console.log('🚀 === CONSULTANT API CALL STARTED ===');
      console.log('📍 Center ID:', centerId);
      
      setIsLoadingConsultants(true);
      const response = await getConsultants(centerId);
      
      console.log('✅ === CONSULTANT API RESPONSE RECEIVED ===');
      console.log('📊 Data array length:', response?.users?.data?.length || 0);
      
      if (response && response.users && response.users.data && response.users.data.length > 0) {
        // Filter for actual consultants only
        const actualConsultants = response.users.data.filter(user => {
          return user.userType === 'CONSULTANT';
        });
        
        console.log('✅ Filtered consultants count:', actualConsultants.length);
        setConsultants(actualConsultants);
        
        // Don't auto-select consultant, but load slots for all consultants in center
        console.log('🎯 Loading slots for all consultants in center');
        setShouldLoadSlots(true);
      } else {
        console.log('⚠️ No consultants found');
        setConsultants([]);
        setShouldLoadSlots(false);
      }
      
      setIsLoadingConsultants(false);
      
    } catch (error) {
      console.error('❌ Error fetching consultants:', error);
      setConsultants([]);
      setIsLoadingConsultants(false);
      setShouldLoadSlots(false);
    }
  };

  const fetchServicesForConsultant = async (consultantId) => {
    try {
      console.log('🔧 Fetching services for consultant:', consultantId);
      setIsLoadingServices(true);
      const response = await getServices(selectedCenterId);
      console.log('🔧 Services response:', response);
      
      if (response.services && response.services.length > 0) {
        setServices(response.services);
        const firstService = response.services[0];
        setSelectedService(firstService);
        console.log('✅ Auto-selected service:', firstService._id);
        setShouldLoadSlots(true);
      }
      setIsLoadingServices(false);
    } catch (error) {
      console.error('❌ Error fetching services:', error);
      setIsLoadingServices(false);
    }
  };

  const handleConsultantSelect = (consultant) => {
    console.log('👨⚕️ Consultant manually selected:', consultant._id);
    setSelectedConsultant(consultant);
    setConsultantSheetVisible(false);
    
    // Force refresh of slots for this specific consultant
    console.log('🎯 Loading slots for specific consultant:', consultant._id);
    setShouldLoadSlots(false); // Reset first
    setTimeout(() => {
      setShouldLoadSlots(true); // Then enable to force refresh
    }, 100);
  };

  const handleServiceSelect = (service) => {
    console.log('🔧 Service selected:', service._id);
    setSelectedService(service);
    setServiceSheetVisible(false);
    setShouldLoadSlots(true);
  };

  const handleProceed = () => {
    if (!selectedTime || !location) {
      Alert.alert('Error', 'Please select time and location');
      return;
    }

    const selectedCenter = centers.find(center => center.name === location);
    if (!selectedCenter) {
      Alert.alert('Error', 'Selected center not found');
      return;
    }

    // Navigate to confirmation screen with all booking details
    navigation.navigate('BookingConfirmation', {
      sessionType,
      location,
      date: selectedDate,
      time: selectedTime,
      consultant: selectedConsultant,
      selectedTime: selectedTime,
      timeSlots: timeSlots,
      selectedCenter: selectedCenter
    });
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Book Appointment" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <ContentContainer style={twStyles.container}>
          <View style={[twStyles["mb-32"]]}>
            <SessionTypeSelector
              sessionType={sessionType}
              onSessionTypeChange={setSessionType}
            />
          </View>

          <View style={[twStyles["mb-32"]]}>
            <H3Text style={{ marginBottom: 16, fontFamily: fonts.dmSans.bold }}>Session Details</H3Text>
            
            <Card style={{ padding: 16, marginBottom: 12 }}>
              <TouchableOpacity onPress={() => setCenterSheetVisible(true)}>
                <View style={[twStyles.row, twStyles["items-center"], twStyles["justify-between"]]}>
                  <View>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>Center</SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {location || 'Select Center'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>

            <Card style={{ padding: 16, marginBottom: 12, opacity: !selectedCenterId ? 0.5 : 1 }}>
              <TouchableOpacity 
                onPress={() => selectedCenterId && !isLoadingConsultants && setConsultantSheetVisible(true)}
                disabled={!selectedCenterId || isLoadingConsultants}
              >
                <View style={[twStyles.row, twStyles["items-center"], twStyles["justify-between"]]}>
                  <View>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>Consultant</SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {isLoadingConsultants ? 'Loading...' : 
                       selectedConsultant ? `${selectedConsultant.profileData?.firstName || ''} ${selectedConsultant.profileData?.lastName || ''}`.trim() || 'Unknown Consultant' : 
                       'All Consultants (Tap to select specific)'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>

            <Card style={{ padding: 16, opacity: !selectedCenterId ? 0.5 : 1 }}>
              <TouchableOpacity 
                onPress={() => selectedCenterId && setServiceSheetVisible(true)}
                disabled={!selectedCenterId}
              >
                <View style={[twStyles.row, twStyles["items-center"], twStyles["justify-between"]]}>
                  <View>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>Service</SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {selectedService?.name || 'All Services'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>
          </View>

        </ContentContainer>

        {shouldLoadSlots && selectedCenterId && (
          <View style={[twStyles["mb-24"]]}>
            <VisitDetailsSelector
              key={`${selectedCenterId}-${selectedConsultant?._id || 'all'}`}
              onDateSelect={(date) => {
                console.log('📅 Date selected:', date);
                setSelectedDate(date);
              }}
              selectedTime={selectedTime}
              onTimeSelect={(timeSlot) => {
                console.log('⏰ Time slot selected:', timeSlot);
                setSelectedTime(timeSlot.id);
              }}
              onTimeSlotsUpdate={setTimeSlots}
              selectedCenterId={selectedCenterId}
              selectedConsultantId={selectedConsultant?._id || null}
              selectedServiceId={selectedService?._id || null}
              initialSelectedDate={selectedDate}
            />
          </View>
        )}

        <View style={[
          twStyles.row,
          twStyles["m-20"],
          twStyles["p-12"],
          {
            backgroundColor: colors.active,
            borderRadius: 16,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: colors.border,
          }
        ]}>
          <View style={[
            twStyles.center,
            {
              width: 24,
              height: 24,
              borderRadius: 16,
              backgroundColor: colors.white,
              marginRight: 12,
            }
          ]}>
            <SmallText style={{ color: colors.primary, fontSize: 18, fontWeight: 'bold' }}>₹</SmallText>
          </View>
          <View style={twStyles["flex-1"]}>
            <SmallText style={{ color: colors.primary }}>
              {"We charge INR 100 to ensure your booking.\nIt will be adjusted in your final payment."}
            </SmallText>
          </View>
        </View>
      </ScrollView>

      <BottomSheet
        isVisible={isCenterSheetVisible}
        onClose={() => {
          console.log('🔴 Closing center sheet');
          setCenterSheetVisible(false);
        }}
        title={(() => {
          const titleValue = "Select Center";
          console.log('🏥 BottomSheet title type:', typeof titleValue, 'value:', titleValue);
          return titleValue;
        })()}
      >
        <LocationSelector
          locations={centers
            .filter(center => {
              const centerName = String(center?.name || '');
              const keywords = ['HSR', 'Whitefield', 'Indiranagar'];
              return keywords.some(keyword => 
                centerName.toLowerCase().includes(keyword.toLowerCase())
              );
            })
            .map(center => {
              const centerName = String(center?.name || 'Unknown Center');
              const centerAddress = center?.address ? 
                `${String(center.address.street || '')}, ${String(center.address.city || '')}, ${String(center.address.state || '')} ${String(center.address.zip || '')}`.trim() || 'No address available'
                : 'No address available';
              
              console.log('🏥 Filtered center:', { name: centerName, address: centerAddress });
              
              return {
                name: centerName,
                address: centerAddress
              };
            })}
          selectedLocation={String(location || '')}
          onLocationSelect={handleLocationSelect}
        />
      </BottomSheet>

      <BottomSheet
        isVisible={isServiceSheetVisible}
        onClose={() => setServiceSheetVisible(false)}
        title="Select Service"
      >
        <View style={{ padding: 16 }}>
          {services.map((service) => (
            <TouchableOpacity
              key={service._id}
              onPress={() => handleServiceSelect(service)}
              style={[
                twStyles.row,
                twStyles["items-center"],
                twStyles["justify-between"],
                { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border }
              ]}
            >
              <View>
                <BodyText style={{ fontFamily: fonts.dmSans.medium }}>{String(service.name || 'Unknown Service')}</BodyText>
                {service.description && (
                  <SmallText style={{ color: colors.tertiary, marginTop: 4 }}>
                    {String(service.description || '')}
                  </SmallText>
                )}
              </View>
              {selectedService?._id === service._id && (
                <Ionicons name="checkmark" size={20} color={colors.primary} />
              )}
            </TouchableOpacity>
          ))}
        </View>
      </BottomSheet>

      <BottomSheet
        isVisible={isConsultantSheetVisible}
        onClose={() => {
          console.log('🔴 Closing consultant sheet');
          setConsultantSheetVisible(false);
        }}
        title="Select Consultant"
      >
        <View style={{ padding: 16 }}>
          {(() => {
            console.log('🎭 === CONSULTANT DROPDOWN RENDER ===');
            console.log('📊 Consultants array length:', consultants.length);
            console.log('📋 Consultants array:', consultants);
            console.log('🔍 Is consultant sheet visible:', isConsultantSheetVisible);
            console.log('⏳ Is loading consultants:', isLoadingConsultants);
            
            if (consultants.length === 0) {
              console.log('❌ No consultants - showing empty state');
              return (
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <BodyText>No consultants available</BodyText>
                </View>
              );
            }
            
            // Add option to show all consultants
            const consultantOptions = [
              {
                _id: 'all',
                profileData: {
                  firstName: 'All',
                  lastName: 'Consultants'
                },
                userType: 'ALL'
              },
              ...consultants
            ];
            
            console.log('✅ Rendering', consultantOptions.length, 'consultant options');
            return consultantOptions.map((consultant, index) => {
              console.log(`🔍 Rendering consultant ${index + 1}:`, {
                id: consultant._id,
                firstName: consultant.profileData?.firstName,
                lastName: consultant.profileData?.lastName,
                userType: consultant.userType
              });
              
              const firstName = consultant.profileData?.firstName || '';
              const lastName = consultant.profileData?.lastName || '';
              const fullName = `${firstName} ${lastName}`.trim() || 'Unknown Consultant';
              const userType = consultant.userType || 'Unknown';
              
              console.log(`👤 Consultant ${index + 1} display name:`, fullName);
              
              return (
                <TouchableOpacity
                  key={consultant._id}
                  onPress={() => {
                    console.log('👆 Consultant tapped:', consultant._id, fullName);
                    if (consultant._id === 'all') {
                      console.log('👥 All Consultants selected - resetting to center level');
                      setSelectedConsultant(null);
                      setConsultantSheetVisible(false);
                      // Force refresh for center-level slots
                      setShouldLoadSlots(false);
                      setTimeout(() => {
                        setShouldLoadSlots(true);
                      }, 100);
                    } else {
                      handleConsultantSelect(consultant);
                    }
                  }}
                  style={[
                    twStyles.row,
                    twStyles["items-center"],
                    twStyles["justify-between"],
                    { paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: colors.border }
                  ]}
                >
                  <View>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {fullName}
                    </BodyText>
                    <SmallText style={{ color: colors.tertiary, marginTop: 4 }}>
                      {userType} • {consultant.profileData?.category || 'General'}
                    </SmallText>
                  </View>
                  {(consultant._id === 'all' && !selectedConsultant) || (selectedConsultant?._id === consultant._id) && (
                    <Ionicons name="checkmark" size={20} color={colors.primary} />
                  )}
                </TouchableOpacity>
              );
            });
          })()}
        </View>
      </BottomSheet>

      <View style={[
        twStyles["px-16"],
        {
          backgroundColor: '#FFFFFF',
          paddingVertical: 8,
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
        }
      ]}>
        <PrimaryButton
          title="Proceed to Confirm"
          onPress={handleProceed}
          disabled={!selectedTime || !location}
        />
      </View>
    </GradientLayout>
  );
};

export default BookAppointmentScreen; 