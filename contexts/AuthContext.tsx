import React, { createContext, useContext, useEffect, useState, ReactNode, useCallback } from 'react';
import { router } from 'expo-router';
import { authService } from '../services/authService';
import { User } from '../types';

interface AuthContextData {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  // Authentication methods
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  loginWithSSO: () => Promise<{ success: boolean; error?: string }>;
  register: (email: string, password: string, name: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<{ success: boolean; error?: string }>;
  // User management
  updateUser: (userData: Partial<User>) => void;
  refreshUser: () => Promise<void>;
  // Password reset
  requestPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (token: string, newPassword: string) => Promise<{ success: boolean; error?: string }>;
  // Token management
  getAccessToken: () => Promise<string | null>;
  ensureValidToken: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const isAuthenticated = !!user;

  // Update user data in context and notify listeners
  const updateUser = useCallback((userData: Partial<User>) => {
    setUser(prev => (prev ? { ...prev, ...userData } : null));
  }, []);

  // Refresh user data from the server
  const refreshUser = useCallback(async () => {
    try {
      const userData = await authService.getProfile();
      if (userData) {
        setUser(userData);
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error);
    }
  }, []);

  // Check authentication state on mount and set up auth listener
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        // The auth service will handle token validation and user state
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
        
        // Set up auth state change listener
        const unsubscribe = authService.addAuthListener((authenticated, userData) => {
          setUser(userData);
          
          // Redirect based on auth state
          if (authenticated) {
            router.replace('/(tabs)');
          } else {
            router.replace('/auth/login');
          }
        });
        
        return () => {
          unsubscribe();
        };
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const result = await authService.login(email, password);
      
      if (!result.success) {
        return { success: false, error: result.error || 'Login failed' };
      }
      
      // The auth service handles token storage and state updates
      // The auth listener will handle the state update and navigation
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'An unknown error occurred' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithSSO = async () => {
    try {
      setIsLoading(true);
      const result = await authService.startSSOFlow();
      
      if (!result.success) {
        return { success: false, error: result.error || 'SSO login failed' };
      }
      
      return { success: true };
    } catch (error) {
      console.error('SSO login error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'An unknown error occurred during SSO login' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      setIsLoading(true);
      const result = await authService.register({ email, password, name });
      
      if (!result.success) {
        return { success: false, error: result.error || 'Registration failed' };
      }
      
      return { success: true };
      
      // The auth service handles token storage and state updates
      // The auth listener will handle the state update and navigation
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      await authService.logout();
      // The auth listener will handle the state update and navigation
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to logout' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Password reset methods
  const requestPasswordReset = async (email: string) => {
    try {
      setIsLoading(true);
      const result = await authService.requestPasswordReset(email);
      return result;
    } catch (error) {
      console.error('Password reset request error:', error);
      return { 
        success: false, 
        error: 'Failed to request password reset' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (token: string, newPassword: string) => {
    try {
      setIsLoading(true);
      const result = await authService.resetPassword(token, newPassword);
      return result;
    } catch (error) {
      console.error('Password reset error:', error);
      return { 
        success: false, 
        error: 'Failed to reset password' 
      };
    } finally {
      setIsLoading(false);
    }
  };

  // Token management
  const getAccessToken = async (): Promise<string | null> => {
    return authService.getAccessToken();
  };

  const ensureValidToken = async (): Promise<boolean> => {
    return authService.ensureValidToken();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        // Authentication
        login,
        loginWithSSO,
        register,
        logout,
        // User management
        updateUser,
        refreshUser,
        // Password reset
        requestPasswordReset,
        resetPassword,
        // Token management
        getAccessToken,
        ensureValidToken,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
};

export default AuthContext;
