import { useEffect } from 'react';
import { router } from 'expo-router';
import * as SecureStore from 'expo-secure-store';

export const useAuthGuard = (requireAuth = true) => {
  useEffect(() => {
    const checkAuth = async () => {
      const token = await SecureStore.getItemAsync('authToken');
      
      if (requireAuth && !token) {
        // If authentication is required but no token is found, redirect to login
        router.replace('/auth/login');
      } else if (!requireAuth && token) {
        // If authentication is not required but user is logged in, redirect to home
        router.replace('/(tabs)');
      }
    };

    checkAuth();
  }, [requireAuth]);
};
