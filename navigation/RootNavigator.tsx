import React, { useContext, useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import AuthStack from './AuthStack';
import MainTabNavigator from './MainTabNavigator';
import { RootStackParamList } from './types';

const Stack = createStackNavigator<RootStackParamList>();

// Loading screen component
const LoadingScreen = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
    <ActivityIndicator size="large" />
  </View>
);

const RootNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [initializing, setInitializing] = useState(true);

  // Handle deep linking for password reset and other deep links
  const linking = {
    prefixes: ['tangabuku://', 'https://tangabuku.com'],
    config: {
      screens: {
        Auth: {
          screens: {
            ResetPassword: 'reset-password/:token',
          },
        },
      },
    },
  };

  // Show loading screen while checking auth state
  if (initializing || isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer 
      linking={linking}
      fallback={<LoadingScreen />}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {isAuthenticated ? (
          // User is authenticated, show main app
          <Stack.Screen name="Main" component={MainTabNavigator} />
        ) : (
          // User is not authenticated, show auth flow
          <Stack.Screen name="Auth" component={AuthStack} />
        )}
        
        {/* Add modal screens here that should be available in both auth and main app */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;
