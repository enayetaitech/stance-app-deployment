import { createNavigationContainerRef } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef();

export const setNavigationRef = (ref) => {
  // No need to set ref as we're using createNavigationContainerRef
};

export const navigate = (name, params) => {
  if (navigationRef.isReady()) {
    navigationRef.navigate(name, params);
  } else {
    console.log('Navigation is not ready yet');
  }
}; 