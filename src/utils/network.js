import { ApolloClient, InMemoryCache, gql } from '@apollo/client';
import AsyncStorage from '@react-native-async-storage/async-storage';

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

    console.log('Request Headers:', headers);
    return headers;
  } catch (error) {
    console.error('Error getting headers:', error);
    return {};
  }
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
    console.error('GraphQL Mutation Error:', error);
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
    console.error('GraphQL Query Error:', error);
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
        unit
        exercise
        maxTarget
        targetDate
        achievements {
          achievement
          notes
        }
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
    }
  }
`;

export const getGoalSets = async (patientId) => {
  return executeQuery(GOAL_SETS_QUERY, { patientId });
}; 