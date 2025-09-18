import { apiClient } from './api';
import { secureStorage } from './secureStorage';
import { User } from '../types';
import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';

// Configure the auth session for deep linking
const useProxy = true; // Enable for development with Expo Go
const redirectUri = AuthSession.makeRedirectUri({
  useProxy,
  path: 'auth/callback',
});

// Define the shape of the token response
interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

// Authentication Service
class AuthService {
  private currentUser: User | null = null;
  private isAuthenticated: boolean = false;
  private authListeners: Array<(isAuthenticated: boolean, user: User | null) => void> = [];

  constructor() {
    this.initializeAuth();
  }

  // Add auth state change listener
  addAuthListener(listener: (isAuthenticated: boolean, user: User | null) => void): () => void {
    this.authListeners.push(listener);
    // Immediately invoke with current state
    listener(this.isAuthenticated, this.currentUser);
    
    // Return unsubscribe function
    return () => {
      this.authListeners = this.authListeners.filter(l => l !== listener);
    };
  }

  // Notify all listeners of auth state change
  private notifyAuthStateChange() {
    this.authListeners.forEach(listener => 
      listener(this.isAuthenticated, this.currentUser)
    );
  }

  // Initialize authentication state
  private async initializeAuth(): Promise<void> {
    try {
      // Check if we have a stored auth token
      const token = await secureStorage.getAuthToken();
      if (!token) return;

      // Check if token is expired
      const isExpired = await secureStorage.isTokenExpired();
      
      if (isExpired) {
        // Try to refresh the token
        const refreshSuccess = await this.refreshAccessToken();
        if (!refreshSuccess) {
          await this.logout();
          return;
        }
      } else {
        // Set the existing token
        apiClient.setToken(token);
      }
      
      // Try to get user profile
      const response = await apiClient.getProfile();
      if (response.success && response.data) {
        this.currentUser = response.data;
        this.isAuthenticated = true;
        this.notifyAuthStateChange();
      } else {
        // Token is invalid, remove it
        await this.logout();
      }
    } catch (error) {
      console.error('Error initializing auth:', error);
      await this.logout();
    }
  }

  // Check if user is authenticated
  isUserAuthenticated(): boolean {
    return this.isAuthenticated;
  }
  
  // Get user profile
  async getProfile(): Promise<User | null> {
    try {
      const response = await apiClient.getProfile();
      if (response.success && response.data) {
        this.currentUser = response.data;
        return this.currentUser;
      }
      return null;
    } catch (error) {
      console.error('Error getting profile:', error);
      return null;
    }
  }

  // Login user with email and password
  async login(email: string, password: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiClient.login(email, password);
      
      if (response.success && response.data) {
        const { token, refresh_token, user, expires_in } = response.data;
        
        // Save tokens and expiry securely
        await secureStorage.saveAuthToken(token);
        await secureStorage.saveRefreshToken(refresh_token);
        if (expires_in) {
          await secureStorage.saveTokenExpiry(expires_in);
        }
        
        // Set token in API client
        apiClient.setToken(token);
        
        // Update auth state
        this.currentUser = user;
        this.isAuthenticated = true;
        this.notifyAuthStateChange();
        
        // Save user data to secure storage
        await secureStorage.saveUserData(user);
        
        return { success: true };
      }
      
      return { 
        success: false, 
        error: response.error || 'Login failed. Please check your credentials and try again.' 
      };
    } catch (error) {
      console.error('Login error:', error);
      return { 
        success: false, 
        error: 'An error occurred during login. Please try again later.' 
      };
    }
  }
  
  // Request password reset
  async requestPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${apiClient.getBaseUrl()}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return { 
          success: false, 
          error: data.message || 'Failed to request password reset' 
        };
      }
      
      return { success: true };
    } catch (error) {
      console.error('Password reset request error:', error);
      return { 
        success: false, 
        error: 'An error occurred while processing your request. Please try again.' 
      };
    }
  }
  
  // Reset password with token
  async resetPassword(
    token: string, 
    newPassword: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${apiClient.getBaseUrl()}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, newPassword }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        return { 
          success: false, 
          error: data.message || 'Failed to reset password' 
        };
      }
      
      return { success: true };
    } catch (error) {
      console.error('Password reset error:', error);
      return { 
        success: false, 
        error: 'An error occurred while resetting your password. Please try again.' 
      };
    }
  }

  // Initiate SSO flow
  async initiateSSO(): Promise<{ url: string } | { error: string }> {
    try {
      const response = await apiClient.ssoInitiate();
      return { url: response.authorizationUrl };
    } catch (error) {
      console.error('SSO initiation error:', error);
      return { error: 'Failed to start SSO process' };
    }
  }

  // Handle SSO callback
  async handleSSOCallback(code: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiClient.ssoCallback(code);
      
      if (response.success && response.data) {
        const { token, refresh_token, user, expires_in } = response.data;
        
        // Save tokens and expiry
        await secureStorage.saveAuthToken(token);
        await secureStorage.saveRefreshToken(refresh_token);
        if (expires_in) {
          await secureStorage.saveTokenExpiry(expires_in);
        }
        
        // Set token in API client
        apiClient.setToken(token);
        
        // Update auth state
        this.currentUser = user;
        this.isAuthenticated = true;
        this.notifyAuthStateChange();
        
        // Save user data
        await secureStorage.saveUserData(user);
        
        return { success: true };
      }
      
      return { 
        success: false, 
        error: response.error || 'SSO authentication failed' 
      };
    } catch (error) {
      console.error('SSO callback error:', error);
      return { 
        success: false, 
        error: 'An error occurred during SSO authentication' 
      };
    }
  }
  
  // Start SSO flow with deep linking
  async startSSOFlow(): Promise<{ success: boolean; error?: string }> {
    try {
      // Get the authorization URL
      const result = await this.initiateSSO();
      if ('error' in result) {
        return { success: false, error: result.error };
      }
      
      // Open the auth URL in the browser
      const authResult = await WebBrowser.openAuthSessionAsync(
        result.url,
        redirectUri,
        { showInRecents: true }
      );
      
      if (authResult.type === 'success') {
        // Extract the code from the redirect URL
        const url = new URL(authResult.url);
        const code = url.searchParams.get('code');
        
        if (!code) {
          throw new Error('No authorization code found in callback URL');
        }
        
        // Exchange the code for tokens
        return this.handleSSOCallback(code);
      } else if (authResult.type === 'cancel') {
        return { success: false, error: 'Authentication was cancelled' };
      } else {
        return { success: false, error: 'Authentication failed' };
      }
    } catch (error) {
      console.error('SSO flow error:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'An unknown error occurred' 
      };
    }
  }

  // Refresh access token
  private async refreshAccessToken(): Promise<boolean> {
    try {
      const refreshToken = await secureStorage.getRefreshToken();
      if (!refreshToken) return false;
      
      const response = await apiClient.refreshToken(refreshToken);
      
      if (response.success && response.data) {
        const { access_token, refresh_token, expires_in } = response.data;
        
        // Save new tokens and expiry
        await secureStorage.saveAuthToken(access_token);
        if (refresh_token) {
          await secureStorage.saveRefreshToken(refresh_token);
        }
        if (expires_in) {
          await secureStorage.saveTokenExpiry(expires_in);
        }
        
        // Update API client
        apiClient.setToken(access_token);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      return false;
    }
  }
  
  // Check if token is expired
  async isTokenExpired(): Promise<boolean> {
    return secureStorage.isTokenExpired();
  }
  
  // Get access token
  async getAccessToken(): Promise<string | null> {
    return secureStorage.getAuthToken();
  }
  
  // Ensure valid token is available
  async ensureValidToken(): Promise<boolean> {
    const token = await this.getAccessToken();
    if (!token) return false;
    
    const isExpired = await this.isTokenExpired();
    if (isExpired) {
      return this.refreshAccessToken();
    }
    
    return true;
  }

  // Register user
  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiClient.register(userData);
      
      if (response.success && response.data) {
        // Save token securely
        await secureStorage.saveAuthToken(response.data.token);
        
        // Set token in API client
        apiClient.setToken(response.data.token);
        
        // Save user data
        this.currentUser = response.data.user;
        await secureStorage.saveUserData(response.data.user);
        
        this.isAuthenticated = true;
        
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Registration failed' };
      }
    } catch (error) {
      console.error('Error during registration:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }

  // Logout user
  async logout(): Promise<void> {
    try {
      // Call logout endpoint
      await apiClient.logout();
      
      // Clear stored data
      await secureStorage.removeAuthToken();
      await secureStorage.clearAllData();
      
      // Clear API client token
      apiClient.setToken('');
      
      // Reset local state
      this.currentUser = null;
      this.isAuthenticated = false;
    } catch (error) {
      console.error('Error during logout:', error);
      // Still clear local data even if API call fails
      await secureStorage.removeAuthToken();
      apiClient.setToken('');
      this.currentUser = null;
      this.isAuthenticated = false;
    }
  }

  // Check if user is authenticated
  getIsAuthenticated(): boolean {
    return this.isAuthenticated;
  }

  // Get current user with type safety
  getCurrentUser<T extends User>(): T | null {
    return this.currentUser as T | null;
  }

  // Update user profile
  async updateProfile(profileData: Partial<any>): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await apiClient.updateProfile(profileData);
      
      if (response.success && response.data) {
        // Update local user data
        this.currentUser = { ...this.currentUser, ...response.data };
        await secureStorage.saveUserData(this.currentUser);
        
        return { success: true };
      } else {
        return { success: false, error: response.error || 'Profile update failed' };
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      return { success: false, error: 'An unexpected error occurred' };
    }
  }

  // Refresh authentication token
  async refreshToken(): Promise<boolean> {
    try {
      // In a real implementation, you would have a refresh token endpoint
      // For now, we'll just check if the current token is still valid
      const profileResponse = await apiClient.getProfile();
      
      if (profileResponse.success && profileResponse.data) {
        this.currentUser = profileResponse.data;
        return true;
      } else {
        // Token is invalid, logout
        await this.logout();
        return false;
      }
    } catch (error) {
      console.error('Error refreshing token:', error);
      return false;
    }
  }

  // Check if user is following another user
  async isFollowing(userId: string): Promise<boolean> {
    try {
      if (!this.currentUser) return false;
      
      // If we have an API endpoint for this, we should use it:
      // const response = await apiClient.checkIfFollowing(userId);
      // return response.success && response.data?.isFollowing === true;
      
      // For now, we'll use the isFollowing flag if it exists
      // In a real implementation, you might want to fetch fresh data
      return this.currentUser.isFollowing === true;
    } catch (error) {
      console.error('Error checking follow status:', error);
      return false;
    }
  }
}

export const authService = new AuthService();
