import { apiClient } from './api';
import { secureStorage } from './secureStorage';
import * as Network from 'expo-network';

// Sync Service
class SyncService {
  private isSyncing: boolean = false;
  private lastSyncTime: string | null = null;
  private syncSettings: any = {
    autoSync: true,
    syncOnWifiOnly: true,
    syncBookmarks: true,
    syncHighlights: true,
    syncNotes: true,
    syncReadingProgress: true,
  };

  constructor() {
    this.loadSyncSettings();
  }

  // Load sync settings from secure storage
  private async loadSyncSettings(): Promise<void> {
    try {
      const settings = await secureStorage.getSyncSettings();
      if (settings) {
        this.syncSettings = { ...this.syncSettings, ...settings };
      }
    } catch (error) {
      console.error('Error loading sync settings:', error);
    }
  }

  // Save sync settings to secure storage
  async saveSyncSettings(settings: Partial<any>): Promise<void> {
    try {
      this.syncSettings = { ...this.syncSettings, ...settings };
      await secureStorage.saveSyncSettings(this.syncSettings);
    } catch (error) {
      console.error('Error saving sync settings:', error);
    }
  }

  // Get current sync settings
  getSyncSettings(): any {
    return this.syncSettings;
  }

  // Check if sync can proceed based on settings and network
  private async canSync(): Promise<boolean> {
    try {
      // Check if auto-sync is enabled
      if (!this.syncSettings.autoSync) {
        return false;
      }

      // Check network connection
      const networkState = await Network.getNetworkStateAsync();
      if (!networkState.isConnected) {
        return false;
      }

      // Check if sync is restricted to WiFi only
      if (this.syncSettings.syncOnWifiOnly && !networkState.isWifi) {
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error checking sync conditions:', error);
      return false;
    }
  }

  // Perform full sync
  async sync(): Promise<{ success: boolean; error?: string }> {
    // Prevent multiple simultaneous sync operations
    if (this.isSyncing) {
      return { success: false, error: 'Sync already in progress' };
    }

    // Check if sync can proceed
    const canProceed = await this.canSync();
    if (!canProceed) {
      return { success: false, error: 'Sync conditions not met' };
    }

    this.isSyncing = true;

    try {
      // Sync user data
      await this.syncUserData();

      // Sync reading progress
      if (this.syncSettings.syncReadingProgress) {
        await this.syncReadingProgress();
      }

      // Sync bookmarks
      if (this.syncSettings.syncBookmarks) {
        await this.syncBookmarks();
      }

      // Sync highlights
      if (this.syncSettings.syncHighlights) {
        await this.syncHighlights();
      }

      // Sync notes
      if (this.syncSettings.syncNotes) {
        await this.syncNotes();
      }

      // Update last sync time
      this.lastSyncTime = new Date().toISOString();
      
      // Notify API of successful sync
      await apiClient.syncData();

      return { success: true };
    } catch (error) {
      console.error('Error during sync:', error);
      return { success: false, error: 'Sync failed' };
    } finally {
      this.isSyncing = false;
    }
  }

  // Sync user data
  private async syncUserData(): Promise<void> {
    try {
      // Get local user data
      const localUserData = await secureStorage.getUserData();
      if (localUserData) {
        // Update user profile if needed
        // This would compare local data with server data
        // For now, we'll just ensure the profile is up to date
        await apiClient.getProfile();
      }
    } catch (error) {
      console.error('Error syncing user data:', error);
    }
  }

  // Sync reading progress
  private async syncReadingProgress(): Promise<void> {
    try {
      // In a real implementation, you would:
      // 1. Get local reading progress data
      // 2. Compare with server data
      // 3. Sync differences
      // For now, we'll just call the API sync endpoint
      console.log('Syncing reading progress...');
    } catch (error) {
      console.error('Error syncing reading progress:', error);
    }
  }

  // Sync bookmarks
  private async syncBookmarks(): Promise<void> {
    try {
      // In a real implementation, you would:
      // 1. Get local bookmarks
      // 2. Compare with server bookmarks
      // 3. Sync differences
      console.log('Syncing bookmarks...');
    } catch (error) {
      console.error('Error syncing bookmarks:', error);
    }
  }

  // Sync highlights
  private async syncHighlights(): Promise<void> {
    try {
      // In a real implementation, you would:
      // 1. Get local highlights
      // 2. Compare with server highlights
      // 3. Sync differences
      console.log('Syncing highlights...');
    } catch (error) {
      console.error('Error syncing highlights:', error);
    }
  }

  // Sync notes
  private async syncNotes(): Promise<void> {
    try {
      // In a real implementation, you would:
      // 1. Get local notes
      // 2. Compare with server notes
      // 3. Sync differences
      console.log('Syncing notes...');
    } catch (error) {
      console.error('Error syncing notes:', error);
    }
  }

  // Get last sync time
  getLastSyncTime(): string | null {
    return this.lastSyncTime;
  }

  // Force sync regardless of settings
  async forceSync(): Promise<{ success: boolean; error?: string }> {
    const previousAutoSync = this.syncSettings.autoSync;
    this.syncSettings.autoSync = true;
    
    const result = await this.sync();
    
    this.syncSettings.autoSync = previousAutoSync;
    return result;
  }

  // Sync when app comes to foreground
  async syncOnForeground(): Promise<void> {
    if (this.syncSettings.autoSync) {
      await this.sync();
    }
  }

  // Sync when network becomes available
  async syncOnNetworkAvailable(): Promise<void> {
    if (this.syncSettings.autoSync) {
      const canProceed = await this.canSync();
      if (canProceed) {
        await this.sync();
      }
    }
  }
}

export const syncService = new SyncService();
