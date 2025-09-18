import * as SecureStore from 'expo-secure-store';
import { Book, ReadingProgress, Bookmark, Highlight, Note } from '../types';

// Secure storage keys
const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  REFRESH_TOKEN: 'refresh_token',
  TOKEN_EXPIRY: 'token_expiry',
  USER_DATA: 'user_data',
  READING_PROGRESS: 'reading_progress',
  BOOKMARKS: 'bookmarks',
  HIGHLIGHTS: 'highlights',
  NOTES: 'notes',
  DOWNLOADS: 'downloads',
  READING_PREFERENCES: 'reading_preferences',
  SYNC_SETTINGS: 'sync_settings',
  DOWNLOAD_SETTINGS: 'download_settings',
};

// Secure Storage Service
class SecureStorageService {
  // Authentication
  async saveAuthToken(token: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKEN, token);
    } catch (error) {
      console.error('Error saving auth token:', error);
      throw error;
    }
  }

  async getAuthToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKEN);
    } catch (error) {
      console.error('Error getting auth token:', error);
      return null;
    }
  }

  async removeAuthToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN);
      // Also remove refresh token and expiry when removing auth token
      await this.removeRefreshToken();
      await SecureStore.deleteItemAsync(STORAGE_KEYS.TOKEN_EXPIRY);
    } catch (error) {
      console.error('Error removing auth token:', error);
      throw error;
    }
  }

  // Refresh Token Management
  async saveRefreshToken(refreshToken: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
    } catch (error) {
      console.error('Error saving refresh token:', error);
      throw error;
    }
  }

  async getRefreshToken(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }

  async removeRefreshToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    } catch (error) {
      console.error('Error removing refresh token:', error);
      throw error;
    }
  }

  // Token Expiry Management
  async saveTokenExpiry(expiresIn: number): Promise<void> {
    try {
      // Calculate expiry timestamp (current time + expiresIn seconds)
      const expiryTime = Date.now() + (expiresIn * 1000);
      await SecureStore.setItemAsync(STORAGE_KEYS.TOKEN_EXPIRY, expiryTime.toString());
    } catch (error) {
      console.error('Error saving token expiry:', error);
      throw error;
    }
  }

  async isTokenExpired(): Promise<boolean> {
    try {
      const expiryTime = await SecureStore.getItemAsync(STORAGE_KEYS.TOKEN_EXPIRY);
      if (!expiryTime) return true;
      
      const expiryTimestamp = parseInt(expiryTime, 10);
      // Add a small buffer (5 minutes) to account for clock skew
      return Date.now() >= (expiryTimestamp - (5 * 60 * 1000));
    } catch (error) {
      console.error('Error checking token expiry:', error);
      return true; // If there's an error, assume token is expired
    }
  }

  // User Data
  async saveUserData(user: any): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
    } catch (error) {
      console.error('Error saving user data:', error);
      throw error;
    }
  }

  async getUserData(): Promise<any | null> {
    try {
      const userData = await SecureStore.getItemAsync(STORAGE_KEYS.USER_DATA);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error getting user data:', error);
      return null;
    }
  }

  // Reading Progress
  async saveReadingProgress(bookId: string, progress: any): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.READING_PROGRESS}_${bookId}`;
      await SecureStore.setItemAsync(key, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving reading progress:', error);
      throw error;
    }
  }

  async getReadingProgress(bookId: string): Promise<any | null> {
    try {
      const key = `${STORAGE_KEYS.READING_PROGRESS}_${bookId}`;
      const progress = await SecureStore.getItemAsync(key);
      return progress ? JSON.parse(progress) : null;
    } catch (error) {
      console.error('Error getting reading progress:', error);
      return null;
    }
  }

  async removeReadingProgress(bookId: string): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.READING_PROGRESS}_${bookId}`;
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('Error removing reading progress:', error);
      throw error;
    }
  }

  // Bookmarks
  async saveBookmarks(bookId: string, bookmarks: any[]): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.BOOKMARKS}_${bookId}`;
      await SecureStore.setItemAsync(key, JSON.stringify(bookmarks));
    } catch (error) {
      console.error('Error saving bookmarks:', error);
      throw error;
    }
  }

  async getBookmarks(bookId: string): Promise<any[] | null> {
    try {
      const key = `${STORAGE_KEYS.BOOKMARKS}_${bookId}`;
      const bookmarks = await SecureStore.getItemAsync(key);
      return bookmarks ? JSON.parse(bookmarks) : null;
    } catch (error) {
      console.error('Error getting bookmarks:', error);
      return null;
    }
  }

  // Highlights
  async saveHighlights(bookId: string, highlights: any[]): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.HIGHLIGHTS}_${bookId}`;
      await SecureStore.setItemAsync(key, JSON.stringify(highlights));
    } catch (error) {
      console.error('Error saving highlights:', error);
      throw error;
    }
  }

  async getHighlights(bookId: string): Promise<any[] | null> {
    try {
      const key = `${STORAGE_KEYS.HIGHLIGHTS}_${bookId}`;
      const highlights = await SecureStore.getItemAsync(key);
      return highlights ? JSON.parse(highlights) : null;
    } catch (error) {
      console.error('Error getting highlights:', error);
      return null;
    }
  }

  // Notes
  async saveNotes(bookId: string, notes: any[]): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.NOTES}_${bookId}`;
      await SecureStore.setItemAsync(key, JSON.stringify(notes));
    } catch (error) {
      console.error('Error saving notes:', error);
      throw error;
    }
  }

  async getNotes(bookId: string): Promise<any[] | null> {
    try {
      const key = `${STORAGE_KEYS.NOTES}_${bookId}`;
      const notes = await SecureStore.getItemAsync(key);
      return notes ? JSON.parse(notes) : null;
    } catch (error) {
      console.error('Error getting notes:', error);
      return null;
    }
  }

  // Downloaded Books (store metadata, not actual content)
  async saveDownloadedBook(bookId: string, metadata: any): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.DOWNLOADS}_${bookId}`;
      await SecureStore.setItemAsync(key, JSON.stringify(metadata));
    } catch (error) {
      console.error('Error saving downloaded book metadata:', error);
      throw error;
    }
  }

  async getDownloadedBook(bookId: string): Promise<any | null> {
    try {
      const key = `${STORAGE_KEYS.DOWNLOADS}_${bookId}`;
      const metadata = await SecureStore.getItemAsync(key);
      return metadata ? JSON.parse(metadata) : null;
    } catch (error) {
      console.error('Error getting downloaded book metadata:', error);
      return null;
    }
  }

  async removeDownloadedBook(bookId: string): Promise<void> {
    try {
      const key = `${STORAGE_KEYS.DOWNLOADS}_${bookId}`;
      await SecureStore.deleteItemAsync(key);
    } catch (error) {
      console.error('Error removing downloaded book:', error);
      throw error;
    }
  }

  // Settings
  async saveReadingPreferences(preferences: any): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.READING_PREFERENCES, JSON.stringify(preferences));
    } catch (error) {
      console.error('Error saving reading preferences:', error);
      throw error;
    }
  }

  async getReadingPreferences(): Promise<any | null> {
    try {
      const preferences = await SecureStore.getItemAsync(STORAGE_KEYS.READING_PREFERENCES);
      return preferences ? JSON.parse(preferences) : null;
    } catch (error) {
      console.error('Error getting reading preferences:', error);
      return null;
    }
  }

  async saveSyncSettings(settings: any): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.SYNC_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving sync settings:', error);
      throw error;
    }
  }

  async getSyncSettings(): Promise<any | null> {
    try {
      const settings = await SecureStore.getItemAsync(STORAGE_KEYS.SYNC_SETTINGS);
      return settings ? JSON.parse(settings) : null;
    } catch (error) {
      console.error('Error getting sync settings:', error);
      return null;
    }
  }

  async saveDownloadSettings(settings: any): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.DOWNLOAD_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving download settings:', error);
      throw error;
    }
  }

  async getDownloadSettings(): Promise<any | null> {
    try {
      const settings = await SecureStore.getItemAsync(STORAGE_KEYS.DOWNLOAD_SETTINGS);
      return settings ? JSON.parse(settings) : null;
    } catch (error) {
      console.error('Error getting download settings:', error);
      return null;
    }
  }

  // Clear all data
  async clearAllData(): Promise<void> {
    try {
      // This would need to be expanded to clear all keys
      await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKEN);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USER_DATA);
      // Note: In a real implementation, you'd want to clear all keys
    } catch (error) {
      console.error('Error clearing all data:', error);
      throw error;
    }
  }
}

export const secureStorage = new SecureStorageService();
