import React from 'react';
import { StatusBar } from 'react-native';
import AppNavigator from './src/components/navigation/AppNavigator';

export default function App() {
  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />
      <AppNavigator />
    </>
  );
} 