# Stance - React Native App with Gradient Layout

A React Native application built with Expo that features a global layout with a vertical gradient from red to blue.

## Features

- Global gradient layout (red to blue vertical gradient)
- Expo-based React Native application
- Clean component structure

## Project Structure

```
stance/
├── App.js                  # Main application entry point
├── src/
│   ├── components/
│   │   ├── layouts/
│   │   │   └── GradientLayout.js  # Global gradient layout component
│   │   └── HomeScreen.js          # Sample screen component
├── assets/                 # Static assets
└── ...
```

## Getting Started

### Prerequisites

- Node.js
- npm or yarn
- Expo CLI

### Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Start the development server:
   ```
   npm start
   ```
   or
   ```
   npx expo start
   ```

## Usage

To use the gradient layout in other screens, simply wrap your screen components with the `GradientLayout` component:

```jsx
import GradientLayout from './src/components/layouts/GradientLayout';

const YourScreen = () => {
  return (
    <GradientLayout>
      {/* Your screen content */}
    </GradientLayout>
  );
};
``` 