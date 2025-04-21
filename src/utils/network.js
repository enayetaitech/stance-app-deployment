import { ApolloClient, InMemoryCache, gql } from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { navigate } from './navigation';

const BASE_URL = 'https://devapi.stance.health/graphql';

// Create Apollo Client instance
const client = new ApolloClient({
  uri: BASE_URL,
  cache: new InMemoryCache(),
  defaultOptions: {
    watchQuery: {
      fetchPolicy: 'network-only',
    },
  },
});

// Refresh Token Mutation
const REFRESH_TOKEN_MUTATION = `
  mutation RefreshToken($refreshToken: String!) {
    refreshToken(token: $refreshToken)
  }
`;

// Function to handle logout
const handleLogout = async () => {
  try {
    console.log('Logging out user...');
    await AsyncStorage.multiRemove(['token', 'refreshToken', 'centerId', 'organizationId', 'userData']);
    // Navigate to login screen
    navigate('Login');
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
      mutation: gql`${REFRESH_TOKEN_MUTATION}`,
      variables: { refreshToken },
      // Don't include auth headers for refresh token call
      context: {
        headers: {}
      }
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
const getHeaders = async () => {
  try {
    const token = await AsyncStorage.getItem('token');
    const centerId = await AsyncStorage.getItem('centerId');
    const organizationId = await AsyncStorage.getItem('organizationId');

    const headers = {
      'Authorization': `Bearer ${token}`,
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
  return error.graphQLErrors?.some(err => 
    err.code === 'GRAPHQL_ERROR' && 
    err.message === 'Not Authorized'
  );
};

// Generic GraphQL mutation function
export const executeMutation = async (mutation, variables = {}) => {
  try {
    // Skip headers for OTP mutations
    const isOTPMutation = mutation.includes('sendOTP') || mutation.includes('verifyOTP');
    
    const headers = isOTPMutation ? {} : await getHeaders();
    
    const { data } = await client.mutate({
      mutation: gql`${mutation}`,
      variables,
      context: {
        headers,
      },
    });
    return data;
  } catch (error) {
    console.log('Mutation error details:', JSON.stringify(error, null, 2));
    
    if (isAuthError(error)) {
      console.log('Auth error detected, attempting token refresh...');
      const refreshSuccess = await refreshToken();
      if (refreshSuccess) {
        console.log('Token refresh successful, retrying mutation...');
        // Retry the mutation with new token
        return executeMutation(mutation, variables);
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
export const executeQuery = async (query, variables = {}) => {
  try {
    const headers = await getHeaders();
    
    const { data } = await client.query({
      query: gql`${query}`,
      variables,
      context: {
        headers,
      },
    });
    return data;
  } catch (error) {
    console.log('Query error details:', JSON.stringify(error, null, 2));
    
    if (isAuthError(error)) {
      console.log('Auth error detected, attempting token refresh...');
      const refreshSuccess = await refreshToken();
      if (refreshSuccess) {
        console.log('Token refresh successful, retrying query...');
        // Retry the query with new token
        return executeQuery(query, variables);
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

// Login specific mutations
export const SEND_OTP_MUTATION = `
  mutation SendOTP($phone: String!) {
    sendOTP(phone: $phone)
  }
`;

export const VERIFY_OTP_MUTATION = `
  mutation VerifyOTP($input: VerifyOTPInput!) {
    verifyOTP(input: $input) {
      user {
        _id
        seqNo
        phone
        email
        isActive
        userType
        profileData {
          ... on Patient {
            firstName
            lastName
            bio
            gender
            dob
            category
            profilePicture
            centers {
                _id
                seqNo
                name
                phone
                location
            }
            organization {
                _id
                logo
                gstNumber
                panNumber
                brandName
                companyName
                socialLinks
            }
          }
        }
      }
      token
      refreshToken
    }
  }
`;

export const sendOTP = async (phone) => {
  return executeMutation(SEND_OTP_MUTATION, { phone });
};

export const verifyOTP = async (phone, otp, token) => {
  return executeMutation(VERIFY_OTP_MUTATION, {
    input: {
      phone,
      otp,
      token,
    },
  });
};

// Goal Sets query
export const GOAL_SETS_QUERY = `
  query GoalSets($patientId: ObjectID!) {
    goalSets(patientId: $patientId) {
        _id
        name
        isActive
        goals {
            _id
            name
            category
            unit
            exercise {
                _id
                name
                media {
                    image
                    video
                    previewGif
                    startPositionImage
                    media_hash
                }
                groupId
                exerciseId
                description
                joints
                muscleGroups
                exerciseTypes
                exerciseResistanceLevel
                numberOfReps
                numberOfSets
                exerciseConfig
                majorAxis
                sensorMovement
                sensorsRequired
                sensorsBodyType
                exerciseStabilityFactor
                exerciseDiffLevel
                startPosition
                exerciseTimePerRep
            }
            maxTarget
            targetDate
            achievements {
                achievement
                notes
            }
            status
        }
        patient {
            _id
            seqNo
            phone
            email
            isActive
            userType
            profileData {
                ... on Patient {
                    firstName
                    lastName
                    bio
                    gender
                    dob
                    category
                    profilePicture
                    centers {
                        _id
                        seqNo
                        name
                        phone
                        location
                    }
                    consultant {
                        _id
                        seqNo
                        phone
                        email
                        isActive
                        userType
                    }
                    organization {
                        _id
                        logo
                        gstNumber
                        panNumber
                        brandName
                        companyName
                        socialLinks
                    }
                }
            }
        }
        status
        targetDate
        createdAt
        updatedAt
        achievements {
            notes
            updatedDate
        }
    }
}
`;

export const getGoalSets = async (patientId) => {
  return executeQuery(GOAL_SETS_QUERY, { patientId });
};

// Centers query
export const CENTERS_QUERY = `
  query Centers {
    centers {
      name
      phone
      location
      _id
      seqNo
      address {
        street
        city
        state
        country
        zip
      }
      organization {
        _id
        logo
        gstNumber
        panNumber
        brandName
        companyName
        socialLinks
      }
    }
  }
`;

export const getCenters = async () => {
  return executeQuery(CENTERS_QUERY);
};

// Create Appointment Mutation
export const CREATE_APPOINTMENT_MUTATION = `
  mutation CreateAppointment($input: CreateAppointmentInput!) {
    createAppointment(input: $input) {
      _id
      seqNo
      __typename
    }
  }
`;

export const createAppointment = async (input) => {
  return executeMutation(CREATE_APPOINTMENT_MUTATION, { input });
}; 