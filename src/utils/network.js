/* eslint-disable prettier/prettier */
import { ApolloClient, InMemoryCache, gql, createHttpLink } from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { navigate } from './navigation';
import {
  REFRESH_TOKEN_MUTATION,
  SEND_OTP_MUTATION,
  SEND_PHONE_OTP_MUTATION,
  VERIFY_OTP_MUTATION,
  VERIFY_PHONE_OTP_MUTATION,
  GOAL_SETS_QUERY,
  ALL_REPORTS_QUERY,
  CREATE_APPOINTMENT_MUTATION,
  UPDATE_APPOINTMENT_MUTATION,
  UPDATE_PATIENT_MUTATION,
  GET_ALL_APPOINTMENTS,
  GET_APPOINTMENT_BY_ID,
  GET_USER_PROFILE,
  GET_CONSULTANTS,
  GET_SERVICES,
  GET_PACKAGES,
  GET_CONSULTANT_SERVICES,
  GET_ADVANCES,
  GET_PATIENT_ADVANCE_SUMMARIES,
  GET_INVOICES,
  GENERATE_INVOICE_PDF_ON_DEMAND,
  GET_CONSULTANT_TIME_SLOTS,
  CHECK_PATIENT_BY_PHONE_QUERY,
  PATIENT_BY_PHONE_QUERY,
  CREATE_PATIENT_MUTATION,
  GET_CENTERS_QUERY,
  GET_PREFERRED_TIMINGS,
  CREATE_PREFERRED_TIMING,
  DELETE_PREFERRED_TIMING,
  UPDATE_PREFERRED_TIMING,
  UPLOAD_FILE_MUTATION,
  GET_FILES_QUERY,
  MATCHES_QUERY,
  VALD_DATA_QUERY,
  VALD_EXERCISE_METADATA_QUERY,
  VALD_EXERCISE_NAMES_QUERY,
  VALD_EXERCISE_QUERY,
} from './queries';
import { DEFAULT_ORGANIZATION_ID, DEFAULT_CENTER_ID, API_KEY } from './constants';

// Use environment variable for API URL, fallback to dev API
// For local development, set EXPO_PUBLIC_API_URL=http://localhost:4000/graphql
// Or use your local IP: EXPO_PUBLIC_API_URL=http://192.168.0.71:4000/graphql
const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/graphql';
console.log('🌐 API BASE_URL:', BASE_URL);
console.log('🔍 EXPO_PUBLIC_API_URL env var:', process.env.EXPO_PUBLIC_API_URL);

// Create Apollo Client instance (use HttpLink with uri per Apollo Client 3.14+)
const client = new ApolloClient({
  link: createHttpLink({ uri: BASE_URL }),
  cache: new InMemoryCache({
    resultCaching: false,
    typePolicies: {
      User: {
        fields: {
          profileData: {
            merge(existing, incoming) {
              // If there's no existing data, return the incoming data
              if (!existing) return incoming;

              // If the incoming data is null/undefined, keep the existing data
              if (!incoming) return existing;

              // For Patient type, merge the fields
              if (incoming.__typename === 'Patient') {
                return {
                  ...existing,
                  ...incoming,
                  // Preserve any fields that might be in existing but not in incoming
                  centers: incoming.centers || existing.centers,
                  consultant: incoming.consultant || existing.consultant,
                  organization: incoming.organization || existing.organization,
                };
              }

              // For other types, just return the incoming data
              return incoming;
            },
          },
        },
      },
    },
  }),
});

// Function to handle logout
const handleLogout = async () => {
  try {
    console.log('Logging out user...');
    await AsyncStorage.multiRemove([
      'token',
      'refreshToken',
      'centerId',
      'organizationId',
      'userData',
    ]);
    // Navigate to phone verification screen
    navigate('PhoneVerification');
  } catch (error) {
    console.log('Error during logout:', error);
  }
};

// Function to refresh token
const refreshToken = async () => {
  try {
    const refreshToken = await AsyncStorage.getItem('refreshToken');
    console.log('Current refresh token:', refreshToken);

    if (!refreshToken) {
      console.log('No refresh token available');
      return false;
    }

    console.log('Attempting to refresh token...');
    const { data } = await client.mutate({
      mutation: gql`
        ${REFRESH_TOKEN_MUTATION}
      `,
      variables: { refreshToken },
      // Don't include auth headers for refresh token call
      context: {
        headers: {},
      },
    });

    console.log('Refresh token response:', JSON.stringify(data, null, 2));

    if (data?.refreshToken) {
      console.log('Token refresh successful');
      await AsyncStorage.setItem('token', data.refreshToken);
      return true;
    }
    console.log('Token refresh failed - no data returned');
    return false;
  } catch (error) {
    console.log('Error refreshing token:', JSON.stringify(error, null, 2));
    return false;
  }
};

// Function to get headers from AsyncStorage
// Get organization/center headers without auth token (for public operations)
// Includes x-api-key header like stance-booking mobile routes
const getOrgHeaders = async () => {
  try {
    const centerId = (await AsyncStorage.getItem('centerId')) || DEFAULT_CENTER_ID;
    const organizationId =
      (await AsyncStorage.getItem('organizationId')) || DEFAULT_ORGANIZATION_ID;

    const headers = {
      'x-center-id': centerId,
      'x-organization-id': organizationId,
      ...(API_KEY && { 'x-api-key': API_KEY }),
    };
    return headers;
  } catch (error) {
    console.log('Error getting org headers, using defaults:', error);
    return {
      'x-center-id': DEFAULT_CENTER_ID,
      'x-organization-id': DEFAULT_ORGANIZATION_ID,
      ...(API_KEY && { 'x-api-key': API_KEY }),
    };
  }
};

const getHeaders = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const centerId = (await AsyncStorage.getItem('centerId')) || DEFAULT_CENTER_ID;
    const organizationId =
      (await AsyncStorage.getItem('organizationId')) || DEFAULT_ORGANIZATION_ID;

    const headers = {
      Authorization: `Bearer ${token}`,
      'x-center-id': centerId,
      'x-organization-id': organizationId,
    };
    return headers;
  } catch (error) {
    console.log('Error getting headers:', error);
    return {};
  }
};

// Function to check if error is an auth error
const isAuthError = (error) => {
  return error.graphQLErrors?.some(
    (err) => err.code === 'GRAPHQL_ERROR' && err.message === 'Not Authorized',
  );
};

// Generic GraphQL mutation function
export const executeMutation = async (mutation, variables = {}, options = {}) => {
  // Skip headers for OTP mutations (phone or email) and public mutations
  const mutationString = typeof mutation === 'string' ? mutation : '';
  const isOTPMutation =
    mutationString.includes('sendOTP') ||
    mutationString.includes('verifyOTP') ||
    mutationString.includes('sendEmailOTP') ||
    mutationString.includes('verifyEmailOTP');

  const isPublicMutation =
    mutationString.includes('createPatient') ||
    mutationString.includes('CreatePatient') ||
    options.skipAuth === true;

  try {
    // For public mutations, send org/center headers without auth token
    // For OTP mutations, send no headers
    // For authenticated mutations, send full headers with token
    let headers;
    if (isOTPMutation) {
      headers = {};
    } else if (isPublicMutation) {
      headers = await getOrgHeaders();
    } else {
      headers = await getHeaders();
    }

    const { data } = await client.mutate({
      mutation: gql`
        ${mutation}
      `,
      variables,
      context: {
        headers,
      },
    });
    return data;
  } catch (error) {
    console.log('Mutation error details:', JSON.stringify(error, null, 2));

    // For public mutations, don't try to refresh tokens or logout
    if (isPublicMutation) {
      console.log('Public mutation error - throwing directly without auth refresh');
      throw error;
    }

    if (isAuthError(error)) {
      console.log('Auth error detected, attempting token refresh...');
      const refreshSuccess = await refreshToken();
      if (refreshSuccess) {
        console.log('Token refresh successful, retrying mutation...');
        // Retry the mutation with new token
        return executeMutation(mutation, variables, options);
      } else {
        console.log('Token refresh failed, logging out...');
        await handleLogout();
        throw new Error('Session expired. Please login again.');
      }
    }
    console.log('GraphQL Mutation Error:', error);
    throw error;
  }
};

// Generic GraphQL query function
export const executeQuery = async (query, variables = {}, options = {}) => {
  // Skip headers for queries that don't require auth
  // Check the actual query string content
  const queryString = typeof query === 'string' ? query : '';
  const isPublicQuery =
    queryString.includes('query Centers') ||
    queryString.includes('query CheckPatientByPhone') ||
    queryString.includes('query PatientByPhone') ||
    options.skipAuth === true;

  try {
    // For public queries, send org/center headers without auth token
    // For authenticated queries, send full headers with token
    const headers = isPublicQuery ? await getOrgHeaders() : await getHeaders();

    const result = await client.query({
      query: gql`
        ${query}
      `,
      variables,
      fetchPolicy: options.fetchPolicy || 'network-only', // Default to network-only for fresh data
      errorPolicy: options.errorPolicy || 'none',
      context: {
        headers,
      },
    });
    if (result.errors?.length) {
      console.log('GraphQL partial errors:', result.errors.map((e) => e.message).join(', '));
    }
    return result.data;
  } catch (error) {
    console.log('Query error details:', JSON.stringify(error, null, 2));

    // For public queries, don't try to refresh tokens or logout
    if (isPublicQuery) {
      console.log('Public query error - throwing directly without auth refresh');
      throw error;
    }

    if (isAuthError(error)) {
      console.log('Auth error detected, attempting token refresh...');
      const refreshSuccess = await refreshToken();
      if (refreshSuccess) {
        console.log('Token refresh successful, retrying query...');
        // Retry the query with new token
        return executeQuery(query, variables, options);
      } else {
        console.log('Token refresh failed, logging out...');
        await handleLogout();
        throw new Error('Session expired. Please login again.');
      }
    }
    console.log('GraphQL Query Error:', error);
    throw error;
  }
};

// Login specific mutations (email OTP)
export const sendOTP = async (email) => {
  return executeMutation(SEND_OTP_MUTATION, { email });
};

export const verifyOTP = async (email, otp, token) => {
  return executeMutation(VERIFY_OTP_MUTATION, {
    input: {
      email,
      otp,
      token,
    },
  });
};

// Phone OTP mutations
export const sendPhoneOTP = async (phone) => {
  return executeMutation(SEND_PHONE_OTP_MUTATION, { phone });
};

export const verifyPhoneOTP = async (phone, otp, token) => {
  return executeMutation(VERIFY_PHONE_OTP_MUTATION, {
    input: {
      phone,
      otp,
      token,
    },
  });
};

// Patient queries
export const checkPatientByPhone = async (phone, organizationId) => {
  return executeQuery(CHECK_PATIENT_BY_PHONE_QUERY, { phone, organizationId }, { skipAuth: true });
};

export const getPatientByPhone = async (phone) => {
  return executeQuery(PATIENT_BY_PHONE_QUERY, { phone }, { skipAuth: true });
};

export const createPatient = async (input) => {
  return executeMutation(CREATE_PATIENT_MUTATION, { input }, { skipAuth: true });
};

export const getCenters = async () => {
  return executeQuery(GET_CENTERS_QUERY, {}, { skipAuth: true });
};

export const getGoalSets = async (patientId) => {
  return executeQuery(GOAL_SETS_QUERY, { patientId });
};

export const getAllReports = async (patientId) => {
  return executeQuery(ALL_REPORTS_QUERY, { patientId });
};

export const getAllAppointments = async (
  patientId,
  search = '',
  cursor = null,
  limit = 20,
  options = {},
) => {
  const currentDate = new Date();
  const randomDays = Math.floor(Math.random() * 30);
  const startDate = new Date(
    currentDate.getFullYear() - 20,
    currentDate.getMonth(),
    currentDate.getDate() + randomDays,
  );
  const endDate = new Date(
    currentDate.getFullYear() + 20,
    currentDate.getMonth(),
    currentDate.getDate() + randomDays,
  );

  const pagination = {
    limit: limit,
  };

  if (cursor) {
    pagination.cursor = cursor;
  }

  const final_payload = {
    filter: {
      startDate: startDate.getTime(),
      endDate: endDate.getTime(),
      eventType: 'APPOINTMENT',
      attendees: [patientId],
      ...(options.appointmentFilter ? { appointmentFilter: options.appointmentFilter } : {}),
    },
    search: search,
    pagination: pagination,
  };
  return executeQuery(GET_ALL_APPOINTMENTS, final_payload, { errorPolicy: 'all' });
};

export const getAppointmentById = async (appointmentId) => {
  return executeQuery(GET_APPOINTMENT_BY_ID, { id: appointmentId });
};

export const getLastPaidAppointment = async (patientId) => {
  const now = new Date();
  return executeQuery(
    GET_ALL_APPOINTMENTS,
    {
      filter: {
        startDate: new Date(now.getFullYear() - 20, 0, 1).getTime(),
        endDate: now.getTime(),
        eventType: 'APPOINTMENT',
        attendees: [patientId],
        appointmentFilter: { status: 'PAID' },
      },
      pagination: { limit: 1 },
      sort: { field: 'START_TIME', order: 'DESC' },
    },
    { errorPolicy: 'all' },
  );
};

export const createAppointment = async (input) => {
  return executeMutation(CREATE_APPOINTMENT_MUTATION, { input });
};

export const getUserProfile = async (userId) => {
  console.log('Getting user profile for userId:', userId);
  return executeQuery(GET_USER_PROFILE, { userId: userId });
};

export const getConsultants = async (centerId) => {
  console.log('🚀 === NETWORK.JS getConsultants CALLED ===');
  console.log('📍 Input centerId:', centerId);

  const allConsultants = [];
  let nextCursor = null;
  let hasNext = true;
  const limit = 50;
  let pageCount = 0;

  try {
    // Fetch all pages of consultants
    while (hasNext) {
      pageCount++;
      console.log(`📄 Fetching page ${pageCount}...`);

      const pagination = {
        limit: limit,
      };

      if (nextCursor) {
        pagination.cursor = nextCursor;
      }

      const queryVariables = {
        userType: 'CONSULTANT',
        centerId: [centerId],
        pagination: pagination,
      };

      console.log('📋 Query variables:', queryVariables);

      const result = await executeQuery(GET_CONSULTANTS, queryVariables);

      console.log(`✅ === PAGE ${pageCount} RESPONSE ===`);
      console.log('📊 Users array length:', result?.users?.data?.length || 0);

      if (result?.users?.data && result.users.data.length > 0) {
        // Accumulate consultants from this page
        allConsultants.push(...result.users.data);

        console.log(`👥 Total consultants so far: ${allConsultants.length}`);

        // Check pagination info
        const paginationInfo = result?.users?.pagination;
        hasNext = paginationInfo?.hasNext || false;
        nextCursor = paginationInfo?.nextCursor || null;

        console.log('📄 Pagination info:', {
          hasNext,
          nextCursor: nextCursor ? `${nextCursor.substring(0, 8)}...` : 'none',
          limit: paginationInfo?.limit,
        });
      } else {
        // No more data
        hasNext = false;
        console.log('⚠️ No more consultants found');
      }
    }

    console.log('✅ === NETWORK.JS getConsultants COMPLETE ===');
    console.log(
      `📊 Total consultants fetched: ${allConsultants.length} across ${pageCount} page(s)`,
    );

    if (allConsultants.length > 0) {
      console.log('👥 All consultants:');
      allConsultants.forEach((user, index) => {
        console.log(`👤 Consultant ${index + 1}:`, {
          id: user._id,
          userType: user.userType,
          firstName: user.profileData?.firstName,
          lastName: user.profileData?.lastName,
          servicesCount: user.profileData?.services?.length || 0,
        });
      });
    }

    // Return result in the same format as before, but with all consultants
    return {
      users: {
        data: allConsultants,
        pagination: {
          hasNext: false, // We've fetched all pages
          hasPrevious: false,
          nextCursor: null,
          prevCursor: null,
          limit: limit,
        },
      },
    };
  } catch (error) {
    console.log('❌ === NETWORK.JS getConsultants ERROR ===');
    console.error('💥 Error:', error);
    throw error;
  }
};

export const getServices = async (centerId) => {
  return executeQuery(GET_SERVICES, {
    centerId: [centerId],
  });
};

export const getPackages = async (centerId) => {
  console.log('Fetching packages for centerId:', centerId);
  return executeQuery(GET_PACKAGES, { centerId: [centerId] });
};

export const getConsultantServices = async (consultantId) => {
  console.log('Fetching services for consultantId:', consultantId);
  return executeQuery(GET_CONSULTANT_SERVICES, { userId: consultantId });
};

export const getUserAdvances = async (userId) => {
  console.log('Fetching advances for userId:', userId);
  return executeQuery(GET_ADVANCES, {
    filter: { patient: userId },
    pagination: { limit: 50 },
  });
};

export const getPatientAdvanceSummaries = async (userId) => {
  console.log('Fetching patient advance summaries for userId:', userId);
  return executeQuery(GET_PATIENT_ADVANCE_SUMMARIES, {
    filter: { patient: userId },
    pagination: { limit: 50 },
  });
};

// Get user invoices
export const getUserInvoices = async (patientId, options = {}) => {
  console.log('Fetching invoices for patientId:', patientId);
  const { limit = 100, cursor, direction = 'FORWARD' } = options;

  const variables = {
    filter: { patient: patientId },
    pagination: {
      limit,
      ...(cursor && { cursor }),
      direction,
    },
    sort: {
      field: 'SEQ_NO',
      order: 'DESC',
    },
  };

  return executeQuery(GET_INVOICES, variables);
};

// Generate invoice PDF on demand
export const generateInvoicePDF = async (invoiceId) => {
  console.log('Generating PDF for invoiceId:', invoiceId);
  const data = await executeQuery(GENERATE_INVOICE_PDF_ON_DEMAND, {
    invoiceId,
  });
  return data?.generateInvoicePDFOnDemand;
};

// Update appointment
export const updateAppointment = async (appointmentId, input) => {
  console.log('Updating appointment:', appointmentId, input);
  return executeMutation(UPDATE_APPOINTMENT_MUTATION, {
    id: appointmentId,
    input,
  });
};

// Cancel appointment - sets status to CANCELLED with reason and optional note
export const cancelAppointment = async (
  appointmentId,
  cancellationReason,
  cancellationNote = '',
) => {
  console.log('Cancelling appointment:', appointmentId, cancellationReason);
  return executeMutation(UPDATE_APPOINTMENT_MUTATION, {
    id: appointmentId,
    input: {
      status: 'CANCELLED',
      cancellationReason,
      cancellationNote,
    },
  });
};

// Reschedule appointment - cancels old appointment and links to new one
export const rescheduleAppointment = async (oldAppointmentId, newAppointmentId) => {
  console.log('Rescheduling appointment:', oldAppointmentId, 'to', newAppointmentId);

  // Cancel the old appointment with RESCHEDULED reason and link to new appointment
  await executeMutation(UPDATE_APPOINTMENT_MUTATION, {
    id: oldAppointmentId,
    input: {
      status: 'CANCELLED',
      cancellationReason: 'RESCHEDULED',
      rescheduledTo: newAppointmentId,
    },
  });

  // Update the new appointment with reschedule history
  return executeMutation(UPDATE_APPOINTMENT_MUTATION, {
    id: newAppointmentId,
    input: {
      rescheduledFrom: [oldAppointmentId],
    },
  });
};

// Update patient profile
export const updatePatient = async (patientId, input, options = {}) => {
  console.log('Updating patient profile:', patientId, input);
  return executeMutation(UPDATE_PATIENT_MUTATION, {
    id: patientId,
    input,
  }, options);
};

// Preferred Timings
export const getPreferredTimings = async (userId, organizationId) => {
  return executeQuery(GET_PREFERRED_TIMINGS, { userId, organizationId });
};

export const createPreferredTiming = async (userId, organizationId, input) => {
  return executeMutation(CREATE_PREFERRED_TIMING, { userId, organizationId, input });
};

export const deletePreferredTiming = async (id) => {
  return executeMutation(DELETE_PREFERRED_TIMING, { id });
};

export const updatePreferredTiming = async (id, input) => {
  return executeMutation(UPDATE_PREFERRED_TIMING, { id, input });
};

export const getConsultantsByCenters = async (centerIds) => {
  if (!centerIds || centerIds.length === 0) return { users: { data: [] } };
  return executeQuery(GET_CONSULTANTS, {
    userType: 'CONSULTANT',
    centerId: centerIds,
    pagination: { limit: 100 },
  });
};

// Get files for a user
export const getFiles = async (ownerId, ownerType = 'USER', documentType = 'PATIENT_UPLOAD') => {
  console.log('Fetching files for ownerId:', ownerId);
  return executeQuery(GET_FILES_QUERY, {
    filter: {
      ownerId,
      ownerType,
      documentType,
    },
  });
};

// Upload file using multipart form data (cannot use Apollo for file uploads)
export const uploadFile = async (fileUploadInput) => {
  try {
    console.log('Uploading file:', fileUploadInput);

    // Get authentication headers
    const token = await AsyncStorage.getItem('token');
    const centerId = (await AsyncStorage.getItem('centerId')) || DEFAULT_CENTER_ID;
    const organizationId =
      (await AsyncStorage.getItem('organizationId')) || DEFAULT_ORGANIZATION_ID;

    // Create FormData for multipart upload
    const formData = new FormData();

    // Create operations JSON (GraphQL mutation)
    const operations = {
      query: UPLOAD_FILE_MUTATION,
      variables: {
        input: {
          name: fileUploadInput.name,
          details: fileUploadInput.details,
          ownerId: fileUploadInput.ownerId,
          ownerType: fileUploadInput.ownerType,
          documentType: fileUploadInput.documentType,
        },
      },
    };

    // Append operations (must be first)
    formData.append('operations', JSON.stringify(operations));

    // Append map (must be second) - maps file position to GraphQL variable path
    formData.append('map', JSON.stringify({ 0: ['variables.input.file'] }));

    // Append file (must be last)
    formData.append('0', {
      uri: fileUploadInput.file.uri,
      type: fileUploadInput.file.type || 'application/octet-stream',
      name: fileUploadInput.file.name,
    });

    // Make fetch request (React Native FormData handles multipart/form-data automatically)
    const response = await fetch(BASE_URL, {
      method: 'POST',
      body: formData,
      headers: {
        Authorization: `Bearer ${token}`,
        'x-center-id': centerId,
        'x-organization-id': organizationId,
        // DON'T set Content-Type - let FormData set it with boundary
      },
    });

    const result = await response.json();

    if (result.errors) {
      console.error('Upload errors:', result.errors);
      throw new Error(result.errors[0]?.message || 'Upload failed');
    }

    if (!result.data?.uploadFile) {
      throw new Error('Upload failed - no data returned');
    }

    return result.data.uploadFile;
  } catch (error) {
    console.error('Error uploading file:', error);
    throw error;
  }
};

// Get matches (VALD assessment data) - DEPRECATED, use getValdData instead
export const getMatches = async (stanceId) => {
  console.log('Fetching matches for stanceId:', stanceId);
  return executeQuery(MATCHES_QUERY, { stanceId });
};

// Get VALD data (NEW - cleaner API)
export const getValdData = async (stanceId) => {
  console.log('Fetching VALD data for stanceId:', stanceId);
  return executeQuery(VALD_DATA_QUERY, { stanceId });
};

// Get VALD exercise metadata (display names and metric details)
export const getValdExerciseMetadata = async () => {
  console.log('Fetching VALD exercise metadata');
  return executeQuery(VALD_EXERCISE_METADATA_QUERY, {});
};

// Get VALD exercise names
export const getValdExerciseNames = async (stanceId) => {
  console.log('Fetching VALD exercise names for stanceId:', stanceId);
  return executeQuery(VALD_EXERCISE_NAMES_QUERY, { stanceId });
};

// Get specific VALD exercise
export const getValdExercise = async (stanceId, exerciseName) => {
  console.log('Fetching VALD exercise:', exerciseName, 'for stanceId:', stanceId);
  return executeQuery(VALD_EXERCISE_QUERY, { stanceId, exerciseName });
};

