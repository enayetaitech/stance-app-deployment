module.exports = ({ config }) => {
  return {
    ...config,
    name: 'stance',
    slug: 'stance',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon-new1024.png',
    userInterfaceStyle: 'light',
    newArchEnabled: true,
    splash: {
      image: './assets/icon-new1024.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.deftronin.stance.health',
      infoPlist: {
        ITSAppUsesNonExemptEncryption: false,
      },
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/icon-new1024.png',
        backgroundColor: '#ffffff',
      },
      package: 'com.stance.health',
    },
    plugins: [
      'expo-font',
      './plugins/withAndroid16KBPageSize',
      [
        'expo-build-properties',
        {
          android: {
            targetSdkVersion: 35,
            compileSdkVersion: 35,
            ndkVersion: '27.1.12297006',
          },
        },
      ],
    ],
    web: {
      favicon: './assets/favicon.png',
    },
    fonts: {
      'DMSans-Regular': './assets/fonts/dmsans/DMSans-Regular.ttf',
      'DMSans-Medium': './assets/fonts/dmsans/DMSans-Medium.ttf',
      'DMSans-Semi': './assets/fonts/dmsans/DMSans-Semi.ttf',
      'DMSans-Bold': './assets/fonts/dmsans/DMSans-Bold.ttf',
      'Unbounded-Regular': './assets/fonts/unbounded/Unbounded-Regular.ttf',
      'Unbounded-Medium': './assets/fonts/unbounded/Unbounded-Medium.ttf',
      'Unbounded-Semi': './assets/fonts/unbounded/Unbounded-Semi.ttf',
      'Unbounded-Bold': './assets/fonts/unbounded/Unbounded-Bold.ttf',
    },
    extra: {
      eas: {
        projectId: 'b5266fbe-4b43-4032-a6b4-60a146e0ccf0',
      },
      // API Key for public GraphQL operations (matches stance-booking)
      // Set this via environment variable: EXPO_PUBLIC_API_KEY
      apiKey: process.env.EXPO_PUBLIC_API_KEY || '',
      // API URL for GraphQL endpoint
      // For local dev: EXPO_PUBLIC_API_URL=http://localhost:4000/graphql
      // Or use your local IP: EXPO_PUBLIC_API_URL=http://192.168.0.71:4000/graphql
      apiUrl: process.env.EXPO_PUBLIC_API_URL || 'https://devapi.stance.health/graphql',
    },
    owner: 'healthflex',
  };
};
