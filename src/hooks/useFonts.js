import * as Font from 'expo-font';
import { useEffect, useState } from 'react';

export const useFonts = () => {
  const [fontsLoaded, setFontsLoaded] = useState(false);

  useEffect(() => {
    async function loadFonts() {
      try {
        await Font.loadAsync({
          'DMSans-Regular': require('../../assets/fonts/dmsans/DMSans-Regular.ttf'),
          'DMSans-Medium': require('../../assets/fonts/dmsans/DMSans-Medium.ttf'),
          'DMSans-Semi': require('../../assets/fonts/dmsans/DMSans-Semi.ttf'),
          'DMSans-Bold': require('../../assets/fonts/dmsans/DMSans-Bold.ttf'),
          'Unbounded-Regular': require('../../assets/fonts/unbounded/Unbounded-Regular.ttf'),
          'Unbounded-Medium': require('../../assets/fonts/unbounded/Unbounded-Medium.ttf'),
          'Unbounded-Semi': require('../../assets/fonts/unbounded/Unbounded-Semi.ttf'),
          'Unbounded-Bold': require('../../assets/fonts/unbounded/Unbounded-Bold.ttf'),
        });
        setFontsLoaded(true);
      } catch (error) {
        console.log('Error loading fonts:', error);
        setFontsLoaded(true); // Set to true even on error to not block app rendering
      }
    }

    loadFonts();
  }, []);

  return fontsLoaded;
}; 