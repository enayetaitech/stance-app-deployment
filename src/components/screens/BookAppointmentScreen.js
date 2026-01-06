import React, { useState, useEffect } from 'react';
import { View, ScrollView, Alert, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ContentContainer, Card } from '../ui-atoms/Card';
import { H3Text, SmallText, BodyText } from '../ui-atoms/Typography';
import { PrimaryButton } from '../ui-atoms/Buttons';
import GradientLayout from '../layouts/GradientLayout';
import ScreenHeader from '../ui-molecules/ScreenHeader';
import BottomSheet from '../ui-molecules/BottomSheet';
import LocationSelector from '../ui-molecules/LocationSelector';
import { SessionTypeSelector } from '../ui-molecules/SessionTypeSelector';
import { SessionDetailsSelector } from '../ui-molecules/SessionDetailsSelector';
import {
  getCenters,
  createAppointment,
  getConsultants,
  getServices,
  getPackages,
  getUserAdvances,
} from '../../utils/network';
import { twStyles } from '../../theme/utils';
import { colors } from '../../theme/colors';
import { fonts } from '../../theme/fonts';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { VisitDetailsSelector } from '../ui-molecules/VisitDetailsSelector';
import { Ionicons } from '@expo/vector-icons';
import { TextInput } from 'react-native';

const CONSULTANT_TYPES = [
  { id: 'physiotherapist', label: 'Physiotherapist', value: 'Physiotherapist' },
  { id: 'snc_coach', label: 'S&C Coach', value: 'SNC_Coach' },
];

const BookAppointmentScreen = ({ navigation }) => {
  const [sessionType, setSessionType] = useState('in-person');
  const [selectedConsultantType, setSelectedConsultantType] = useState('Physiotherapist');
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
    return `${days[today.getDay()]}, ${today.getDate()} ${months[today.getMonth()]}`;
  });
  const [selectedConsultant, setSelectedConsultant] = useState(null);
  const [patientCenter, setPatientCenter] = useState(null);
  const [selectedCenterId, setSelectedCenterId] = useState(null);
  const [timeSlots, setTimeSlots] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [services, setServices] = useState([]);
  const [consultants, setConsultants] = useState([]);
  const [allConsultants, setAllConsultants] = useState([]); // Store all consultants before filtering
  const [isServiceSheetVisible, setServiceSheetVisible] = useState(false);
  const [isConsultantSheetVisible, setConsultantSheetVisible] = useState(false);
  const [isCenterSheetVisible, setCenterSheetVisible] = useState(false);
  const [isLoadingConsultants, setIsLoadingConsultants] = useState(false);
  const [isLoadingServices, setIsLoadingServices] = useState(false);
  const [shouldLoadSlots, setShouldLoadSlots] = useState(false);
  const [userPackages, setUserPackages] = useState([]);
  const [consultantServices, setConsultantServices] = useState([]);
  const [centerServices, setCenterServices] = useState([]);
  const [availableServices, setAvailableServices] = useState([]);
  const [packageServices, setPackageServices] = useState([]);
  const [nonPackageServices, setNonPackageServices] = useState([]);
  const [consultantSearch, setConsultantSearch] = useState('');
  const [serviceSearch, setServiceSearch] = useState('');
  const [serviceFilter, setServiceFilter] = useState(null); // 'package', 'non-package', null for no filter

  useEffect(() => {
    loadPatientCenter();
  }, []);

  useEffect(() => {
    if (patientCenter) {
      fetchCenters();
      fetchInitialData();
      // Fetch user packages once on load
      fetchUserPackagesAndReturn().then((packageIds) => {
        setUserPackages(packageIds);
      });
    }
  }, [patientCenter]);

  // Initialize shouldLoadSlots when both center and consultant are available
  useEffect(() => {
    if (selectedCenterId && selectedConsultant) {
      console.log('🔄 === INITIALIZING SLOTS ===');
      console.log('🔄 Center ID:', selectedCenterId);
      console.log('🔄 Consultant ID:', selectedConsultant._id);
      setShouldLoadSlots(true);
      console.log('🔄 shouldLoadSlots initialized to true');
    } else {
      setShouldLoadSlots(false);
      console.log('🔄 shouldLoadSlots set to false - missing center or consultant');
    }
  }, [selectedCenterId, selectedConsultant]);

  useEffect(() => {
    console.log('🔄 === CONSULTANTS STATE CHANGED ===');
    console.log('📊 New consultants length:', consultants.length);
    console.log('📋 New consultants array:', consultants);
  }, [consultants]);

  // Reset selected service and consultant when consultant type changes, and refilter services
  useEffect(() => {
    setSelectedService(null);
    setSelectedConsultant(null);
    setShouldLoadSlots(false);
    
    // Refilter services based on new consultant type
    if (centerServices.length > 0) {
      const packageServiceIds = new Set(userPackages || []);
      
      const filteredServices = centerServices.filter((service) => {
        const serviceName = service.name?.toLowerCase() || '';
        const serviceDesignation = service.designation?.toLowerCase() || '';

        if (selectedConsultantType === 'Physiotherapist') {
          return (
            serviceName.includes('physiotherapy') ||
            serviceName.includes('physio') ||
            serviceName.includes('consultation') ||
            serviceName.includes('assessment') ||
            serviceDesignation.includes('physiotherapist') ||
            serviceDesignation === '' ||
            !serviceDesignation
          );
        } else if (selectedConsultantType === 'SNC_Coach') {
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
      
      const taggedServices = filteredServices.map((service) => ({
        ...service,
        isPackage: packageServiceIds.has(service._id),
      }));
      
      setServices(taggedServices);
    }
  }, [selectedConsultantType, centerServices, userPackages]);

  // Filter consultants based on sessionType and consultant type (designation)
  useEffect(() => {
    if (allConsultants.length === 0) {
      setConsultants([]);
      return;
    }

    console.log('🔍 === FILTERING CONSULTANTS BY SESSION TYPE AND DESIGNATION ===');
    console.log('📋 Session type:', sessionType);
    console.log('👨⚕️ Consultant type (designation):', selectedConsultantType);
    console.log('👥 Total consultants before filtering:', allConsultants.length);

    const filtered = allConsultants.filter((consultant) => {
      // Must have allowOnlineBooking enabled
      if (!consultant.profileData?.allowOnlineBooking) {
        return false;
      }

      // Filter by designation
      const consultantDesignation = consultant.profileData?.designation || '';
      const designationMatch = 
        consultantDesignation === selectedConsultantType ||
        (selectedConsultantType === 'SNC_Coach' && 
         (consultantDesignation === 'S&C Coach' || consultantDesignation === 'SNC_Coach')) ||
        (selectedConsultantType === 'Physiotherapist' && 
         (consultantDesignation === 'Physiotherapist' || !consultantDesignation || consultantDesignation === ''));

      if (!designationMatch) {
        console.log(`👤 ${consultant.profileData?.firstName} ${consultant.profileData?.lastName}: designation mismatch (${consultantDesignation} vs ${selectedConsultantType})`);
        return false;
      }

      const deliveryMode = consultant.profileData?.allowOnlineDelivery;

      if (sessionType === 'online') {
        // For online: only show ONLINE or BOTH
        const isOnlineEligible = deliveryMode === 'ONLINE' || deliveryMode === 'BOTH';
        console.log(`👤 ${consultant.profileData?.firstName} ${consultant.profileData?.lastName}: deliveryMode=${deliveryMode}, isOnlineEligible=${isOnlineEligible}`);
        return isOnlineEligible;
      } else {
        // For in-person: only show OFFLINE or BOTH
        const isInPersonEligible = deliveryMode === 'OFFLINE' || deliveryMode === 'BOTH';
        console.log(`👤 ${consultant.profileData?.firstName} ${consultant.profileData?.lastName}: deliveryMode=${deliveryMode}, isInPersonEligible=${isInPersonEligible}`);
        return isInPersonEligible;
      }
    });

    console.log('✅ Filtered consultants count:', filtered.length);
    setConsultants(filtered);

    // If currently selected consultant is not in filtered list, clear selection
    if (selectedConsultant && selectedConsultant._id !== 'all') {
      const isStillAvailable = filtered.some((c) => c._id === selectedConsultant._id);
      if (!isStillAvailable) {
        console.log('⚠️ Selected consultant no longer available for this session type/designation, clearing selection');
        setSelectedConsultant(null);
        setSelectedService(null);
        setShouldLoadSlots(false);
      }
    }
  }, [sessionType, selectedConsultantType, allConsultants, selectedConsultant]);

  // Refetch consultants when sessionType changes and center is selected
  useEffect(() => {
    if (selectedCenterId && allConsultants.length > 0) {
      // Re-filter existing consultants (no need to refetch from API)
      console.log('🔄 Session type changed, re-filtering consultants for center:', selectedCenterId);
    }
  }, [sessionType, selectedCenterId]);

  useEffect(() => {
    console.log('🏥 === CENTER SERVICES STATE CHANGED ===');
    console.log('📊 New center services length:', centerServices.length);
    console.log(
      '📋 Center services array:',
      centerServices.map((s) => ({ id: s._id, name: s.name })),
    );
  }, [centerServices]);

  useEffect(() => {
    console.log('🔧 === SERVICES STATE CHANGED ===');
    console.log('📊 New services length:', services.length);
    console.log('📋 Services array reference:', services);
    console.log('🔧 Services state updated at:', new Date().toISOString());

    if (services.length > 0) {
      console.log('✅ Services are now available for rendering');
      console.log(
        '✅ First 3 services:',
        services.slice(0, 3).map((s) => s.name),
      );
    } else {
      console.log('⚠️ Services state is empty');
    }
  }, [services]);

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
        const patientCenterData = response.centers.find((c) => c._id === patientCenter);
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

        if (
          consultantsResponse.users &&
          consultantsResponse.users.data &&
          consultantsResponse.users.data.length > 0
        ) {
          // Filter for actual consultants
          const actualConsultants = consultantsResponse.users.data.filter(
            (user) => user.userType === 'CONSULTANT',
          );
          console.log('👨⚕️ Filtered consultants:', actualConsultants.length);

          // Store all consultants, filtering by sessionType will happen in useEffect
          setAllConsultants(actualConsultants);
        } else {
          console.log('⚠️ No consultants found in initial response');
          setAllConsultants([]);
          setConsultants([]);
        }
        setIsLoadingConsultants(false);

        // Fetch center services
        await fetchCenterServices(selectedCenterId);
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
    const selectedCenter = centers.find((center) => center.name === locationName);
    if (selectedCenter) {
      setSelectedCenterId(selectedCenter._id);
      setSelectedConsultant(null);
      setSelectedService(null);
      setAllConsultants([]);
      setConsultants([]);
      setServices([]);
      setShouldLoadSlots(false);

      console.log(
        '🚀 Starting consultant fetch for center:',
        selectedCenter._id,
        'name:',
        locationName,
      );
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
        const actualConsultants = response.users.data.filter((user) => {
          return user.userType === 'CONSULTANT';
        });

        console.log('✅ Filtered consultants count:', actualConsultants.length);
        // Store all consultants, filtering by sessionType will happen in useEffect
        setAllConsultants(actualConsultants);

        // Don't auto-select consultant, but load slots for all consultants in center
        console.log('🎯 Loading slots for all consultants in center');
        setShouldLoadSlots(true);
      } else {
        console.log('⚠️ No consultants found');
        setAllConsultants([]);
        setConsultants([]);
        setShouldLoadSlots(false);
      }

      setIsLoadingConsultants(false);

      // Also fetch services for this center
      await fetchCenterServices(centerId);
    } catch (error) {
      console.error('❌ Error fetching consultants:', error);
      setAllConsultants([]);
      setConsultants([]);
      setIsLoadingConsultants(false);
      setShouldLoadSlots(false);
    }
  };

  const fetchCenterServices = async (centerId) => {
    try {
      console.log('🏥 === FETCHING CENTER SERVICES ===');
      console.log('🏥 Center ID:', centerId);

      const response = await getServices(centerId);

      console.log('🏥 === RAW API RESPONSE ===');
      console.log('🏥 Full response:', JSON.stringify(response, null, 2));
      console.log('🏥 Response type:', typeof response);
      console.log('🏥 Response keys:', Object.keys(response || {}));
      console.log('🏥 Services array:', response?.services);
      console.log('🏥 Services length:', response?.services?.length || 0);

      if (
        response &&
        response.services &&
        Array.isArray(response.services) &&
        response.services.length > 0
      ) {
        console.log('✅ Services found, processing...');
        response.services.forEach((service, index) => {
          console.log(`🏥 ${index + 1}. ${service.name} (ID: ${service._id}) - ₹${service.price}`);
        });
        setCenterServices(response.services);
        console.log('✅ Center services state updated with', response.services.length, 'services');

        // Filter services by designation and tag with package status
        const packageServiceIdsSet = new Set(userPackages || []);
        
        // Filter services based on designation (similar to ServiceSelectionModal)
        const filteredServices = response.services.filter((service) => {
          const serviceName = service.name?.toLowerCase() || '';
          const serviceDesignation = service.designation?.toLowerCase() || '';

          if (selectedConsultantType === 'Physiotherapist') {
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
          } else if (selectedConsultantType === 'SNC_Coach') {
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
        
        const allCenterServices = filteredServices.map((service) => ({
          ...service,
          isPackage: packageServiceIdsSet.has(service._id),
        }));
        setServices(allCenterServices);
        console.log('✅ Services state updated with filtered center services:', allCenterServices.length);
      } else {
        console.log('⚠️ No services found - response structure:', {
          hasResponse: !!response,
          hasServices: !!response?.services,
          isArray: Array.isArray(response?.services),
          length: response?.services?.length,
        });
        setCenterServices([]);
        setServices([]);
      }
    } catch (error) {
      console.error('❌ Error fetching center services:', error);
      console.error('❌ Error details:', JSON.stringify(error, null, 2));
      setCenterServices([]);
      setServices([]);
    }
  };

  const fetchUserPackagesAndReturn = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (!userDataString) {
        console.log('⚠️ No user data found');
        setUserPackages([]);
        return [];
      }

      const userData = JSON.parse(userDataString);
      const userId = userData.user?._id;

      if (!userId) {
        console.log('⚠️ No user ID found');
        setUserPackages([]);
        return [];
      }

      console.log('📦 Fetching user advances for userId:', userId);
      let advancesResponse;
      try {
        advancesResponse = await getUserAdvances(userId);
      } catch (error) {
        console.error(
          '❌ Error fetching user advances (GraphQL error - possibly null package names):',
          error,
        );
        setUserPackages([]);
        return [];
      }

      if (!advancesResponse?.advances?.data) {
        console.log('📦 No advances found');
        setUserPackages([]);
        return [];
      }

      // Find package IDs from advances
      const packageIds = [];
      advancesResponse.advances.data.forEach((advance, advanceIndex) => {
        advance.advance.itemsWithBalance?.forEach((itemWithBalance, itemIndex) => {
          const item = itemWithBalance.advanceItem;
          if (item.type === 'PACKAGE' && item.item?._id) {
            packageIds.push(item.item._id);
          }
        });
      });

      if (packageIds.length === 0) {
        console.log('📦 No package IDs found in advances');
        setUserPackages([]);
        return [];
      }

      // Fetch package details to get services
      const packageServiceIds = new Set();
      for (const packageId of packageIds) {
        try {
          const packageResponse = await getPackages(selectedCenterId);
          if (packageResponse.packages) {
            const userPackage = packageResponse.packages.find((pkg) => pkg._id === packageId);
            if (userPackage && userPackage.services) {
              const packageName = userPackage.name || 'Unnamed Package';
              console.log(
                `📦 Package "${packageName}" has ${userPackage.services.length} services:`,
              );
              userPackage.services.forEach((service) => {
                const serviceId = typeof service === 'string' ? service : service._id || service;
                console.log(`  📦 Service ID: ${serviceId}`);
                packageServiceIds.add(serviceId);
              });
            }
          }
        } catch (error) {
          console.error('❌ Error fetching package details:', error);
        }
      }

      const serviceIdsArray = Array.from(packageServiceIds);
      console.log('📦 === FINAL PACKAGE SERVICE IDS ===');
      console.log('📦 Total unique service IDs:', serviceIdsArray.length);
      serviceIdsArray.forEach((serviceId, index) => {
        console.log(`📦 ${index + 1}. Service ID: ${serviceId}`);
      });

      setUserPackages(serviceIdsArray);
      return serviceIdsArray;
    } catch (error) {
      console.error('❌ Error fetching user packages:', error);
      setUserPackages([]);
      return [];
    }
  };

  const fetchUserPackages = async () => {
    try {
      const userDataString = await AsyncStorage.getItem('userData');
      if (!userDataString) {
        console.log('⚠️ No user data found');
        setUserPackages([]);
        return;
      }

      const userData = JSON.parse(userDataString);
      const userId = userData.user?._id;

      if (!userId) {
        console.log('⚠️ No user ID found');
        setUserPackages([]);
        return;
      }

      console.log('📦 Fetching user advances for userId:', userId);
      let advancesResponse;
      try {
        advancesResponse = await getUserAdvances(userId);
      } catch (error) {
        console.error(
          '❌ Error fetching user advances (GraphQL error - possibly null package names):',
          error,
        );
        setUserPackages([]);
        return;
      }

      console.log('📦 === RAW ADVANCES RESPONSE ===');
      console.log('📦 Full response:', JSON.stringify(advancesResponse, null, 2));

      if (!advancesResponse?.advances?.data) {
        console.log('📦 No advances found');
        setUserPackages([]);
        return;
      }

      // Find package IDs from advances
      const packageIds = [];
      advancesResponse.advances.data.forEach((advance, advanceIndex) => {
        console.log(`📦 Advance ${advanceIndex + 1}:`, {
          id: advance.advance._id,
          patient: advance.advance.patient,
          itemsWithBalanceCount: advance.advance?.itemsWithBalance?.length || 0,
        });

        advance.advance.itemsWithBalance?.forEach((itemWithBalance, itemIndex) => {
          const item = itemWithBalance.advanceItem;
          console.log(`  📦 Item ${itemIndex + 1}:`, {
            type: item.type,
            itemId: item.item?._id,
            itemName: item.item?.name,
            amount: item.amount,
          });

          if (item.type === 'PACKAGE' && item.item?._id) {
            packageIds.push(item.item._id);
            const itemName = item.item?.name || 'Unnamed Package';
            console.log(`    ✅ Found package ID: ${item.item._id} (${itemName})`);
          }
        });
      });

      console.log('📦 === PACKAGE IDS SUMMARY ===');
      console.log('📦 Total package IDs found:', packageIds.length);
      packageIds.forEach((id, index) => {
        console.log(`📦 ${index + 1}. Package ID: ${id}`);
      });

      if (packageIds.length === 0) {
        console.log('📦 No package IDs found in advances');
        setUserPackages([]);
        return;
      }

      // Fetch package details to get services
      const packageServiceIds = new Set();
      for (const packageId of packageIds) {
        try {
          console.log('📦 Fetching package details for ID:', packageId);
          const packageResponse = await getPackages(selectedCenterId);

          if (packageResponse.packages) {
            const userPackage = packageResponse.packages.find((pkg) => pkg._id === packageId);
            if (userPackage && userPackage.services) {
              const packageName = userPackage.name || 'Unnamed Package';
              console.log(
                `📦 Package "${packageName}" has ${userPackage.services.length} services:`,
              );
              userPackage.services.forEach((service) => {
                // Handle both string IDs and service objects
                const serviceId = typeof service === 'string' ? service : service._id || service;
                console.log(`  📦 Service ID: ${serviceId}`);
                packageServiceIds.add(serviceId);
              });
            }
          }
        } catch (error) {
          console.error('❌ Error fetching package details:', error);
        }
      }

      console.log('📦 === FINAL PACKAGE SERVICE IDS ===');
      console.log('📦 Total unique service IDs:', packageServiceIds.size);
      Array.from(packageServiceIds).forEach((serviceId, index) => {
        console.log(`📦 ${index + 1}. Service ID: ${serviceId}`);
      });

      setUserPackages(Array.from(packageServiceIds));
    } catch (error) {
      console.error('❌ Error fetching user packages:', error);
      setUserPackages([]);
    }
  };

  const fetchConsultantServicesWithPackageIds = async (consultantId, packageServiceIds) => {
    try {
      // Dashboard behavior: do NOT filter services by consultant.
      // Always show all center services (optionally tagged by package status).
      const packageServiceIdsSet = new Set(packageServiceIds || []);
      const allCenterServices = centerServices.map((service) => ({
        ...service,
        isPackage: packageServiceIdsSet.has(service._id),
      }));
      console.log('👨⚕️ Dashboard-mode services (all center services):', allCenterServices.length);
      setServices(allCenterServices);
    } catch (error) {
      console.error('❌ Error filtering consultant services:', error);
      setServices([]);
    }
  };

  const fetchConsultantServices = async (consultantId) => {
    try {
      // Dashboard behavior: do NOT filter services by consultant.
      const packageServiceIds = new Set(userPackages || []);
      const taggedServices = centerServices.map((service) => ({
        ...service,
        isPackage: packageServiceIds.has(service._id),
      }));
      console.log('👨⚕️ Dashboard-mode services (all center services):', taggedServices.length);
      setServices(taggedServices);
    } catch (error) {
      console.error('❌ Error filtering consultant services:', error);
      setServices([]);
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

  const handleConsultantSelect = async (consultant) => {
    console.log('👨⚕️ === CONSULTANT SELECTION DETAILED DEBUG ===');
    console.log('👨⚕️ Selected consultant ID:', consultant._id);
    console.log(
      '👨⚕️ Consultant name:',
      `${consultant.profileData?.firstName} ${consultant.profileData?.lastName}`,
    );
    console.log('👨⚕️ Consultant services count:', consultant.profileData?.services?.length || 0);

    setSelectedService(null);
    setConsultantSheetVisible(false);
    setSelectedConsultant(consultant);
    setIsLoadingServices(true);

    if (consultant.profileData?.services) {
      console.log('👨⚕️ === CONSULTANT SERVICES DETAILS ===');
      consultant.profileData.services.forEach((service, index) => {
        console.log(`👨⚕️ ${index + 1}. ${service.name} (ID: ${service._id}) - ₹${service.price}`);
      });
    } else {
      console.log('👨⚕️ No services found for this consultant');
    }

    console.log('🏥 === CENTER SERVICES DEBUG ===');
    console.log('🏥 Center services state length:', centerServices.length);
    console.log('🏥 Selected center ID:', selectedCenterId);
    console.log('📦 User packages:', userPackages.length, 'packages');
    console.log('📦 User package service IDs:', userPackages);

    // Reset filters
    setServiceSearch('');
    setServiceFilter(null);

    // Check if we need to fetch center services
    let currentCenterServices = centerServices;
    if (currentCenterServices.length === 0) {
      console.log('⚠️ No center services in state, fetching now...');
      try {
        const response = await getServices(selectedCenterId);
        console.log('🏥 Direct fetch response:', response?.services?.length || 0);
        if (response?.services && response.services.length > 0) {
          currentCenterServices = response.services;
          setCenterServices(response.services);
          console.log('🏥 Updated center services directly:', currentCenterServices.length);
        }
      } catch (error) {
        console.error('❌ Error fetching center services:', error);
      }
    }

    console.log('🏥 Current center services after check:', currentCenterServices.length);

    if (currentCenterServices.length === 0) {
      console.log('❌ Still no center services available');
      setServices([]);
      setIsLoadingServices(false);
      return;
    }

    // Ensure we have fresh user packages
    let currentUserPackages = userPackages;
    if (currentUserPackages.length === 0) {
      console.log('⚠️ No user packages in state, fetching fresh packages...');
      currentUserPackages = await fetchUserPackagesAndReturn();
      console.log('📦 Fresh packages fetched:', currentUserPackages.length);
    }

    // Tag services with package status and filter by designation
    const packageServiceIds = new Set(currentUserPackages);
    console.log('📦 Package service IDs for tagging:', Array.from(packageServiceIds));
    console.log('📦 Total package service IDs:', packageServiceIds.size);
    console.log('👨⚕️ Filtering services by designation:', selectedConsultantType);

    // Filter services based on designation (similar to ServiceSelectionModal)
    const filteredServices = currentCenterServices.filter((service) => {
      const serviceName = service.name?.toLowerCase() || '';
      const serviceDesignation = service.designation?.toLowerCase() || '';

      if (selectedConsultantType === 'Physiotherapist') {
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
      } else if (selectedConsultantType === 'SNC_Coach') {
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

    // Dashboard behavior: show filtered center services based on designation
    const taggedServices = filteredServices.map((service) => {
      const isPackage = packageServiceIds.has(service._id);
      console.log(`🏷️ Service "${service.name}"`);
      console.log(`   🆔 Service ID: ${service._id}`);
      console.log(`   📦 Is in packages: ${isPackage}`);
      return {
        ...service,
        isPackage,
      };
    });

    console.log('✅ === DASHBOARD-MODE SERVICES (CENTER ONLY) ===');
    console.log('✅ Services count:', taggedServices.length);
    if (taggedServices.length > 0) {
      console.log('✅ Center services:');
      taggedServices.forEach((service, index) => {
        console.log(
          `✅ ${index + 1}. ${service.name} - ${service.isPackage ? 'PACKAGE' : 'NON-PACKAGE'}`,
        );
      });
    }

    // Update services state
    console.log('🔄 Setting services state with', taggedServices.length, 'services');
    setServices([...taggedServices]);
    setIsLoadingServices(false);

    // Enable slots immediately after consultant selection
    setShouldLoadSlots(true);
    console.log('✅ shouldLoadSlots set to true - Visit details should now appear');
  };

  const handleServiceSelect = async (service) => {
    console.log('🔧 Service selected:', service._id);
    setSelectedService(service);
    setServiceSheetVisible(false);

    // Slots should already be loaded from consultant selection
    console.log('🔧 Service selected - slots should already be visible');
  };

  const checkConsultantSchedule = async () => {
    try {
      if (!selectedConsultant || !selectedCenterId) {
        Alert.alert('Error', 'Please select center and consultant first');
        return;
      }

      console.log('📅 Checking consultant schedule');
      // TODO: Check if consultant has schedule/availability
      // For now, assume schedule exists and enable slots
      setShouldLoadSlots(true);
    } catch (error) {
      console.error('❌ Error checking consultant schedule:', error);
      Alert.alert('Error', 'Schedule for consultant not updated. Please contact support.');
    }
  };

  const handleProceed = () => {
    if (!selectedTime || !location) {
      Alert.alert('Error', 'Please select time and location');
      return;
    }

    const selectedCenter = centers.find((center) => center.name === location);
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
      selectedCenter: selectedCenter,
    });
  };

  return (
    <GradientLayout>
      <ScreenHeader title="Book Appointment" />
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ padding: 20 }}>
          <View style={[twStyles['mb-32']]}>
            <SessionTypeSelector sessionType={sessionType} onSessionTypeChange={setSessionType} />
          </View>

          {/* Consultant Type Selection */}
          <View style={[twStyles['mb-32']]}>
            <H3Text style={{ marginBottom: 8, fontFamily: fonts.dmSans.bold }}>
              Consultant Type
            </H3Text>
            <SmallText style={{ marginBottom: 12, color: colors.tertiary }}>
              Choose the type of consultant
            </SmallText>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {CONSULTANT_TYPES.map((type) => {
                const isSelected = selectedConsultantType === type.value;
                return (
                  <TouchableOpacity
                    key={type.id}
                    style={{
                      flex: 1,
                      paddingVertical: 14,
                      paddingHorizontal: 16,
                      borderRadius: 12,
                      borderWidth: 2,
                      borderColor: isSelected ? '#DDFE71' : '#E5E7EB',
                      backgroundColor: isSelected ? '#F7FEE7' : colors.white,
                      alignItems: 'center',
                    }}
                    onPress={() => setSelectedConsultantType(type.value)}
                    activeOpacity={0.7}
                  >
                    <BodyText
                      style={{
                        fontSize: 14,
                        fontWeight: '600',
                        color: isSelected ? colors.primary : colors.secondary,
                        fontFamily: fonts.dmSans.medium,
                      }}
                    >
                      {type.label}
                    </BodyText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={[twStyles['mb-32']]}>
            <H3Text style={{ marginBottom: 16, fontFamily: fonts.dmSans.bold }}>
              Session Details
            </H3Text>

            <Card style={{ padding: 16, marginBottom: 12 }}>
              <TouchableOpacity onPress={() => setCenterSheetVisible(true)}>
                <View style={[twStyles.row, twStyles['items-center'], twStyles['justify-between']]}>
                  <View style={{ flex: 1 }}>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>
                      Center
                    </SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {location || 'Select Center'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>

            <Card
              style={{
                padding: 16,
                marginBottom: 12,
                opacity: !selectedCenterId ? 0.5 : 1,
              }}
            >
              <TouchableOpacity
                onPress={() =>
                  selectedCenterId && !isLoadingConsultants && setConsultantSheetVisible(true)
                }
                disabled={!selectedCenterId || isLoadingConsultants}
              >
                <View style={[twStyles.row, twStyles['items-center'], twStyles['justify-between']]}>
                  <View style={{ flex: 1 }}>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>
                      Consultant *
                    </SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {isLoadingConsultants
                        ? 'Loading...'
                        : selectedConsultant
                          ? selectedConsultant._id === 'all'
                            ? 'All Consultants'
                            : `${selectedConsultant.profileData?.firstName || ''} ${
                                selectedConsultant.profileData?.lastName || ''
                              }`.trim() || 'Unknown Consultant'
                          : 'Select Consultant'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>

            <Card
              style={{
                padding: 16,
                opacity: !selectedCenterId || !selectedConsultant ? 0.5 : 1,
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  console.log('🔧 Service card clicked');
                  console.log('🔧 Services available:', services.length);
                  console.log('🔧 Selected center:', selectedCenterId);
                  console.log('🔧 Selected consultant:', selectedConsultant?._id);
                  if (selectedCenterId && selectedConsultant) {
                    setServiceSheetVisible(true);
                  }
                }}
                disabled={!selectedCenterId || !selectedConsultant}
              >
                <View style={[twStyles.row, twStyles['items-center'], twStyles['justify-between']]}>
                  <View style={{ flex: 1 }}>
                    <SmallText style={{ color: colors.tertiary, marginBottom: 4 }}>
                      Service *
                    </SmallText>
                    <BodyText style={{ fontFamily: fonts.dmSans.medium }}>
                      {selectedService?.name || 'Select Service'}
                    </BodyText>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.tertiary} />
                </View>
              </TouchableOpacity>
            </Card>
          </View>

          {/* Step 1 Validation: Show message if center or consultant not selected */}
          {(!selectedCenterId || !selectedConsultant) && (
            <Card style={{ padding: 16, marginBottom: 16 }}>
              <View style={[twStyles.row, twStyles['items-center']]}>
                <Ionicons
                  name="information-circle-outline"
                  size={20}
                  color={colors.primary}
                  style={{ marginRight: 8 }}
                />
                <BodyText style={{ color: colors.primary, flex: 1 }}>
                  Please select center and consultant to view available time slots
                </BodyText>
              </View>
            </Card>
          )}

          {/* Show slots after center and consultant are selected */}
          {(() => {
            console.log('🔍 === VISIT DETAILS RENDER CHECK ===');
            console.log('🔍 shouldLoadSlots:', shouldLoadSlots);
            console.log('🔍 selectedCenterId:', selectedCenterId);
            console.log('🔍 selectedConsultant exists:', !!selectedConsultant);
            console.log('🔍 selectedConsultant ID:', selectedConsultant?._id);
            console.log('🔍 consultants loaded:', consultants.length);
            console.log('🔍 centerServices loaded:', centerServices.length);
            const shouldRender = shouldLoadSlots && selectedCenterId && selectedConsultant;
            console.log('🔍 Final decision - Should render:', shouldRender);
            return shouldRender;
          })() && (
            <View style={[twStyles['mb-24']]}>
              <VisitDetailsSelector
                key={`${selectedCenterId}-${selectedConsultant?._id || 'all'}-${sessionType}`}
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
                selectedConsultantId={
                  selectedConsultant?._id === 'all' ? null : selectedConsultant?._id
                }
                selectedServiceId={selectedService?._id}
                initialSelectedDate={selectedDate}
                deliveryMode={sessionType === 'online' ? 'ONLINE' : 'IN_PERSON'}
                designation={selectedConsultantType}
              />
            </View>
          )}

          <View
            style={[
              twStyles.row,
              twStyles['m-20'],
              twStyles['p-12'],
              {
                backgroundColor: colors.white,
                borderRadius: 16,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                twStyles.center,
                {
                  width: 24,
                  height: 24,
                  borderRadius: 16,
                  backgroundColor: colors.white,
                  marginRight: 12,
                },
              ]}
            >
              <SmallText
                style={{
                  color: colors.primary,
                  fontSize: 18,
                  fontWeight: 'bold',
                }}
              >
                ₹
              </SmallText>
            </View>
            <View style={twStyles['flex-1']}>
              <SmallText style={{ color: colors.primary }}>
                {
                  'We charge INR 100 to ensure your booking.\nIt will be adjusted in your final payment.'
                }
              </SmallText>
            </View>
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: '#FFFFFF',
          paddingHorizontal: 16,
          paddingVertical: 8,
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
        }}
      >
        <PrimaryButton
          title="Proceed to Confirm"
          onPress={handleProceed}
          disabled={!selectedTime || !location}
        />
      </View>

      <BottomSheet
        isVisible={isCenterSheetVisible}
        onClose={() => {
          console.log('🔴 Closing center sheet');
          setCenterSheetVisible(false);
        }}
        title="Select Center"
      >
        <LocationSelector
          locations={centers
            .filter((center) => {
              const centerName = String(center?.name || '');
              const keywords = ['HSR', 'Whitefield', 'Indiranagar'];
              return keywords.some((keyword) =>
                centerName.toLowerCase().includes(keyword.toLowerCase()),
              );
            })
            .map((center) => {
              const centerName = String(center?.name || 'Unknown Center');
              const centerAddress = center?.address
                ? `${String(center.address.street || '')}, ${String(
                    center.address.city || '',
                  )}, ${String(center.address.state || '')} ${String(
                    center.address.zip || '',
                  )}`.trim() || 'No address available'
                : 'No address available';

              return {
                name: centerName,
                address: centerAddress,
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
        <View style={{ flex: 1 }}>
          {/* Search and Filters */}
          <View
            style={{
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <TextInput
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: 8,
                paddingHorizontal: 12,
                paddingVertical: 8,
                fontFamily: fonts.dmSans.regular,
                marginBottom: 12,
              }}
              placeholder="Search services..."
              value={serviceSearch}
              onChangeText={setServiceSearch}
            />

            {/* Filter Buttons */}
            <View style={[twStyles.row, { gap: 8 }]}>
              <TouchableOpacity
                onPress={() => setServiceFilter(null)}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: serviceFilter === null ? '#3B82F6' : 'transparent',
                  borderWidth: 1,
                  borderColor: serviceFilter === null ? '#3B82F6' : colors.border,
                }}
              >
                <SmallText
                  style={{
                    color: serviceFilter === null ? colors.white : colors.tertiary,
                  }}
                >
                  All
                </SmallText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setServiceFilter('package')}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: serviceFilter === 'package' ? '#10B981' : 'transparent',
                  borderWidth: 1,
                  borderColor: serviceFilter === 'package' ? '#10B981' : colors.border,
                }}
              >
                <SmallText
                  style={{
                    color: serviceFilter === 'package' ? colors.white : colors.tertiary,
                  }}
                >
                  Package
                </SmallText>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setServiceFilter('non-package')}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor:
                    serviceFilter === 'non-package' ? colors.tertiary : 'transparent',
                  borderWidth: 1,
                  borderColor: serviceFilter === 'non-package' ? colors.tertiary : colors.border,
                }}
              >
                <SmallText
                  style={{
                    color: serviceFilter === 'non-package' ? colors.white : colors.tertiary,
                  }}
                >
                  Non-Package
                </SmallText>
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ flexGrow: 1 }}
            showsVerticalScrollIndicator={false}
          >
            <View style={{ padding: 16 }}>
              {(() => {
                console.log('🔧 === SERVICE DROPDOWN RENDER ===');
                console.log('📊 Services array length:', services.length);
                console.log('⏳ Is loading services:', isLoadingServices);

                if (isLoadingServices) {
                  return (
                    <View
                      style={{
                        padding: 60,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ActivityIndicator size="large" color={colors.primary} />
                    </View>
                  );
                }

                // Filter services based on search and filter
                let filteredServices = services;

                // Apply search filter
                if (serviceSearch.trim()) {
                  filteredServices = filteredServices.filter((service) =>
                    service.name.toLowerCase().includes(serviceSearch.toLowerCase()),
                  );
                }

                // Apply package filter
                if (serviceFilter === 'package') {
                  filteredServices = filteredServices.filter((service) => service.isPackage);
                } else if (serviceFilter === 'non-package') {
                  filteredServices = filteredServices.filter((service) => !service.isPackage);
                }

                if (!filteredServices || filteredServices.length === 0) {
                  console.log('❌ No filtered services - showing empty state');
                  return (
                    <View style={{ padding: 20, alignItems: 'center' }}>
                      <BodyText>No services available</BodyText>
                    </View>
                  );
                }

                console.log('✅ Rendering', filteredServices.length, 'filtered services');

                return filteredServices.map((service, index) => (
                  <TouchableOpacity
                    key={service._id || index}
                    onPress={() => handleServiceSelect(service)}
                    style={[
                      twStyles.row,
                      twStyles['items-center'],
                      {
                        paddingVertical: 16,
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <View style={{ flex: 1, marginRight: 12 }}>
                      <View style={{ marginBottom: 4 }}>
                        <BodyText
                          style={{
                            fontFamily: fonts.dmSans.medium,
                            marginBottom: 6,
                          }}
                        >
                          {String(service.name || 'Unknown Service')}
                        </BodyText>
                        <View style={{ alignSelf: 'flex-start' }}>
                          <View
                            style={{
                              backgroundColor: service.isPackage ? '#10B981' : colors.tertiary,
                              paddingHorizontal: 8,
                              paddingVertical: 2,
                              borderRadius: 12,
                            }}
                          >
                            <SmallText style={{ color: colors.white, fontSize: 10 }}>
                              {service.isPackage ? 'PACKAGE' : 'NON-PACKAGE'}
                            </SmallText>
                          </View>
                        </View>
                      </View>
                      <SmallText
                        style={{
                          color: colors.primary,
                          fontFamily: fonts.dmSans.bold,
                        }}
                      >
                        ₹{service.price || 0}
                      </SmallText>
                      {service.description && (
                        <SmallText style={{ color: colors.tertiary, marginTop: 2 }}>
                          {String(service.description || '')}
                        </SmallText>
                      )}
                    </View>
                    {selectedService?._id === service._id && (
                      <Ionicons
                        name="checkmark"
                        size={20}
                        color={colors.primary}
                        style={{ marginLeft: 8 }}
                      />
                    )}
                  </TouchableOpacity>
                ));
              })()}
            </View>
          </ScrollView>
        </View>
      </BottomSheet>

      <BottomSheet
        isVisible={isConsultantSheetVisible}
        onClose={() => {
          console.log('🔴 Closing consultant sheet');
          setConsultantSheetVisible(false);
          setConsultantSearch('');
        }}
        title="Select Consultant"
      >
        <View style={{ flex: 1 }}>
          {/* Search */}
          <View
            style={{
              padding: 16,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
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
                      lastName: 'Consultants',
                    },
                    userType: 'ALL',
                  },
                  ...consultants,
                ];

                // Filter consultants based on search
                const filteredConsultants = consultantOptions.filter((consultant) => {
                  if (consultant._id === 'all') return true;
                  const fullName = `${
                    consultant.profileData?.firstName || ''
                  } ${consultant.profileData?.lastName || ''}`.trim();
                  return fullName.toLowerCase().includes(consultantSearch.toLowerCase());
                });

                if (filteredConsultants.length === 0) {
                  return (
                    <View style={{ padding: 20, alignItems: 'center' }}>
                      <BodyText>No consultants match your search</BodyText>
                    </View>
                  );
                }

                console.log(
                  '✅ Rendering',
                  filteredConsultants.length,
                  'filtered consultant options',
                );
                return filteredConsultants.map((consultant, index) => {
                  console.log(`🔍 Rendering consultant ${index + 1}:`, {
                    id: consultant._id,
                    firstName: consultant.profileData?.firstName,
                    lastName: consultant.profileData?.lastName,
                    userType: consultant.userType,
                  });

                  const firstName = consultant.profileData?.firstName || '';
                  const lastName = consultant.profileData?.lastName || '';
                  const fullName = `${firstName} ${lastName}`.trim() || 'Unknown Consultant';
                  const userType = consultant.userType || 'Unknown';

                  console.log(`👤 Consultant ${index + 1} display name:`, fullName);

                  return (
                    <TouchableOpacity
                      key={consultant._id}
                      onPress={async () => {
                        console.log('👆 Consultant tapped:', consultant._id, fullName);
                        if (consultant._id === 'all') {
                          console.log(
                            '👥 All Consultants selected - showing all center services and slots',
                          );

                          // Create a special consultant object for "All Consultants"
                          const allConsultantsOption = {
                            _id: 'all',
                            profileData: {
                              firstName: 'All',
                              lastName: 'Consultants',
                            },
                            userType: 'ALL',
                          };

                          setSelectedConsultant(allConsultantsOption);
                          setSelectedService(null);
                          setConsultantSheetVisible(false);
                          setIsLoadingServices(true);

                          // Show filtered center services with package tagging based on designation
                          const currentUserPackages =
                            userPackages.length > 0
                              ? userPackages
                              : await fetchUserPackagesAndReturn();
                          console.log(
                            '👥 All Consultants - Package service IDs:',
                            currentUserPackages,
                          );
                          const packageServiceIds = new Set(currentUserPackages);
                          
                          // Filter services by designation
                          const filteredServices = centerServices.filter((service) => {
                            const serviceName = service.name?.toLowerCase() || '';
                            const serviceDesignation = service.designation?.toLowerCase() || '';

                            if (selectedConsultantType === 'Physiotherapist') {
                              return (
                                serviceName.includes('physiotherapy') ||
                                serviceName.includes('physio') ||
                                serviceName.includes('consultation') ||
                                serviceName.includes('assessment') ||
                                serviceDesignation.includes('physiotherapist') ||
                                serviceDesignation === '' ||
                                !serviceDesignation
                              );
                            } else if (selectedConsultantType === 'SNC_Coach') {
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
                          
                          const allCenterServices = filteredServices.map((service) => ({
                            ...service,
                            isPackage: packageServiceIds.has(service._id),
                          }));
                          console.log('👥 Filtered center services tagged:', allCenterServices.length);
                          setServices([...allCenterServices]);
                          setIsLoadingServices(false);

                          // Show slots for all consultants in center
                          setShouldLoadSlots(true);
                          console.log('👥 All Consultants - Slots should now load');
                        } else {
                          handleConsultantSelect(consultant);
                        }
                      }}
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
                        <BodyText style={{ fontFamily: fonts.dmSans.medium }}>{fullName}</BodyText>
                        <SmallText style={{ color: colors.tertiary, marginTop: 4 }}>
                          {userType} • {consultant.profileData?.category || 'General'}
                        </SmallText>
                      </View>
                      {((consultant._id === 'all' && selectedConsultant?._id === 'all') ||
                        (consultant._id !== 'all' &&
                          selectedConsultant?._id === consultant._id)) && (
                        <Ionicons name="checkmark" size={20} color={colors.primary} />
                      )}
                    </TouchableOpacity>
                  );
                });
              })()}
            </View>
          </ScrollView>
        </View>
      </BottomSheet>
    </GradientLayout>
  );
};

export default BookAppointmentScreen;
