import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { colors } from '../theme/colors';

export const PROFILE_IMAGE =
  'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';
export const STAFF_IMAGE =
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

export const DOCTOR_IMAGE =
  'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';
export const ONLINE_APPOINTMENT_IMAGE =
  'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';

export const MALE_IMAGE = {
  uri: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=200&q=80',
};
export const FEMALE_IMAGE = {
  uri: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&q=80',
};

export const EXERCISE_IMAGES = {
  'High Knees':
    'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Glute bridges':
    'https://images.unsplash.com/photo-1603287681836-b174ce5074c2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Step Ups':
    'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Hip thrusts':
    'https://images.unsplash.com/photo-1517637382994-f02da38c6728?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
  'Donkey kicks':
    'https://images.unsplash.com/photo-1517398823963-c2dc6fc3e837?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
};

export const SAMPLE_REGIMEN_DATA = {
  inProgress: [
    {
      id: 1,
      title: 'Regimen 1',
      duration: '28m',
      progress: '3 of 5',
      exercises: [
        { name: 'High Knees', completed: false },
        { name: 'Glute bridges', completed: false },
        { name: 'Step Ups', completed: true },
        { name: 'Donkey Kicks', completed: true },
        { name: 'Clamshells', completed: true },
      ],
    },
  ],
  completed: [
    {
      id: 2,
      title: 'Regimen 2',
      duration: '65m',
      progress: '6 of 6',
      exercises: [
        { name: 'High Knees', completed: true },
        { name: 'Glute bridges', completed: true },
        { name: 'Step Ups', completed: true },
        { name: 'Donkey Kicks', completed: true },
        { name: 'Clamshells', completed: true },
      ],
    },
  ],
  notStarted: [
    {
      id: 3,
      title: 'Regimen 3',
      duration: '45m',
      progress: '0 of 4',
      exercises: [
        { name: 'High Knees', completed: false },
        { name: 'Glute bridges', completed: false },
        { name: 'Step Ups', completed: false },
        { name: 'Donkey Kicks', completed: false },
        { name: 'Clamshells', completed: false },
      ],
    },
    {
      id: 4,
      title: 'Regimen 4',
      duration: '28m',
      progress: '0 of 5',
      exercises: [
        { name: 'High Knees', completed: false },
        { name: 'Glute bridges', completed: false },
        { name: 'Step Ups', completed: false },
        { name: 'Donkey Kicks', completed: false },
        { name: 'Clamshells', completed: false },
      ],
    },
  ],
};

export const SAMPLE_EXERCISES = [
  { name: 'Glute bridges', weight: '5kg' },
  { name: 'Hip thrusts', weight: '10kg' },
  { name: 'Donkey kicks', weight: '12kg' },
  { name: 'Step Ups', weight: '17kg' },
];

export const SAMPLE_CHAT_DATA = [
  {
    id: 1,
    title: 'Neck pain consultation',
    lastMessage: 'Physiotherapy, preferably with Dr. Arjun',
    timestamp: '2 mins ago',
    image: DOCTOR_IMAGE,
    unread: true,
  },
  {
    id: 2,
    title: 'Booking confirmation',
    lastMessage: 'Your appointment has been confirmed for tomorrow at 10:00 AM',
    timestamp: '1 hour ago',
    image: STAFF_IMAGE,
    unread: false,
  },
  {
    id: 3,
    title: 'Exercise routine clarification',
    lastMessage: 'Please follow the routine as prescribed by Dr. Raj',
    timestamp: 'Yesterday',
    image: PROFILE_IMAGE,
    unread: false,
  },
];

export const SAMPLE_SINGLE_CONVERSATION = [
  {
    id: 1,
    text: 'Hi there, I have been experiencing a neck pain of sorts for the last couple of days.',
    isUser: true,
    timestamp: '2 mins ago',
  },
  {
    id: 2,
    text: 'I am really sorry to hear about that. Have you tried any home remedies?',
    isUser: false,
    timestamp: '1 hour ago',
  },
  {
    id: 3,
    text: 'No, nothing. Can you schedule an appointment for tomorrow?',
    isUser: true,
    timestamp: '1 hour ago',
  },
  {
    id: 4,
    text: 'Surely. What session would you want to schedule?',
    isUser: false,
    timestamp: '1 hour ago',
  },
  {
    id: 5,
    text: 'Physiotherapy, preferably with Dr. Arjun',
    isUser: true,
    timestamp: '1 hour ago',
  },
];

export const SAMPLE_SAVED_PAYMENT_METHODS = [
  {
    title: 'Cards',
    description: 'Visa ****1234',
    rightElement: (
      <TouchableOpacity onPress={() => console.log('Delete Visa card')}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    ),
  },
  {
    title: 'Cards',
    description: 'Mastercard ****7128',
    rightElement: (
      <TouchableOpacity onPress={() => console.log('Delete Mastercard')}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    ),
  },
];

export const SAMPLE_PAYMENT_HISTORY = [
  {
    title: 'Credit Card',
    description: 'INR 1000',
    subtitle: '12 Jan 2025',
  },
  {
    title: 'UPI',
    description: 'INR 950',
    subtitle: '04 Jan 2025',
  },
  {
    title: 'Debit Card',
    description: 'INR 1500',
    subtitle: '26 Dec 2024',
  },
];

// Default Organization ID - matches stance-booking default
// Can be overridden via environment variable if needed
export const DEFAULT_ORGANIZATION_ID = '67fe35f25e42152fb5185a5e';

// Default Center ID - matches stance-booking default for stance-health organization
// Can be overridden via environment variable if needed
export const DEFAULT_CENTER_ID = '67fe36545e42152fb5185a6c';

// API Key for public operations (mobile app)
// This should match the API key used in stance-booking for mobile routes
// Can be overridden via environment variable if needed
export const API_KEY = process.env.EXPO_PUBLIC_API_KEY || process.env.API_KEY || '';