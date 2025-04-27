export const PROFILE_IMAGE = 'https://images.unsplash.com/photo-1633332755192-727a05c4013d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';
export const STAFF_IMAGE = 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=120&q=80';

export const DOCTOR_IMAGE = 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';
export const ONLINE_APPOINTMENT_IMAGE = 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=600&q=80';

export const MALE_IMAGE = { uri: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=200&q=80' };
export const FEMALE_IMAGE = { uri: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=200&q=80' };


const EXERCISE_IMAGES = {
    'High Knees': 'https://images.unsplash.com/photo-1599058917765-a780eda07a3e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
    'Glute bridges': 'https://images.unsplash.com/photo-1603287681836-b174ce5074c2?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
    'Step Ups': 'https://images.unsplash.com/photo-1434608519344-49d77a699e1d?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
    'Hip thrusts': 'https://images.unsplash.com/photo-1517637382994-f02da38c6728?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80',
    'Donkey kicks': 'https://images.unsplash.com/photo-1517398823963-c2dc6fc3e837?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=100&h=100&q=80'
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
        { name: 'Clamshells', completed: true }
      ]
    }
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
        { name: 'Clamshells', completed: true }
      ]
    }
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
        { name: 'Clamshells', completed: false }
      ]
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
        { name: 'Clamshells', completed: false }
      ]
    }
  ]
};

export const SAMPLE_EXERCISES = [
  { name: 'Glute bridges', weight: '5kg' },
  { name: 'Hip thrusts', weight: '10kg' },
  { name: 'Donkey kicks', weight: '12kg' },
  { name: 'Step Ups', weight: '17kg' }
];
