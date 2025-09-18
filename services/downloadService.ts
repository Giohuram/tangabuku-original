import * as FileSystem from 'expo-file-system';
import * as Network from 'expo-network';
import { apiClient } from './api';
import { secureStorage } from './secureStorage';

// Download Service
class DownloadService {
  private downloadQueue: Array<{
    id: string;
    type: 'book' | 'audiobook';
    progress: number;
    status: 'pending' | 'downloading' | 'completed' | 'failed';
  }> = [];

  private downloadSettings: any = {
    autoDownload: false,
    downloadOnWifiOnly: true,
    storageLimit: 1000, // MB
    deleteAfterRead: false,
  };

  private currentDownloads: Map<string, { progress: number; cancel: () => void }> = new Map();

  constructor() {
    this.loadDownloadSettings();
  }

  // Load download settings from secure storage
  private async loadDownloadSettings(): Promise<void> {
    try {
      const settings = await secureStorage.getDownloadSettings();
      if (settings) {
        this.downloadSettings = { ...this.downloadSettings, ...settings };
      }
    } catch (error) {
      console.error('Error loading download settings:', error);
    }
  }

  // Save download settings to secure storage
  async saveDownloadSettings(settings: Partial<any>): Promise<void> {
    try {
      this.downloadSettings = { ...this.downloadSettings, ...settings };
      await secureStorage.saveDownloadSettings(this.downloadSettings);
    } catch (error) {
      console.error('Error saving download settings:', error);
    }
  }

  // Get current download settings
  getDownloadSettings(): any {
    return this.downloadSettings;
  }

  // Check if download can proceed based on settings and network
  private async canDownload(): Promise<boolean> {
    try {
      // Check network connection
      const networkState = await Network.getNetworkStateAsync();
      if (!networkState.isConnected) {
        return false;
      }

      // Check if download is restricted to WiFi only
      if (this.downloadSettings.downloadOnWifiOnly && !networkState.isWifi) {
        return false;
      }

      // Check storage space
      const storageInfo = await FileSystem.getFreeDiskStorageAsync();
      const requiredSpace = 50 * 1024 * 1024; // 50MB minimum
      
      if (storageInfo < requiredSpace) {
        console.warn('Insufficient storage space for download');
        return false;
      }

      return true;
    } catch (error) {
      console.error('Error checking download conditions:', error);
      return false;
    }
  }

  // Download a book
  async downloadBook(bookId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if download can proceed
      const canProceed = await this.canDownload();
      if (!canProceed) {
        return { success: false, error: 'Download conditions not met' };
      }

      // Add to download queue
      this.downloadQueue.push({
        id: bookId,
        type: 'book',
        progress: 0,
        status: 'pending',
      });

      // Process download queue
      this.processDownloadQueue();

      return { success: true };
    } catch (error) {
      console.error('Error initiating book download:', error);
      return { success: false, error: 'Failed to start download' };
    }
  }

  // Download an audiobook
  async downloadAudiobook(bookId: string): Promise<{ success: boolean; error?: string }> {
    try {
      // Check if download can proceed
      const canProceed = await this.canDownload();
      if (!canProceed) {
        return { success: false, error: 'Download conditions not met' };
      }

      // Add to download queue
      this.downloadQueue.push({
        id: bookId,
        type: 'audiobook',
        progress: 0,
        status: 'pending',
      });

      // Process download queue
      this.processDownloadQueue();

      return { success: true };
    } catch (error) {
      console.error('Error initiating audiobook download:', error);
      return { success: false, error: 'Failed to start download' };
    }
  }

  // Process download queue
  private async processDownloadQueue(): Promise<void> {
    // Process one download at a time
    for (const download of this.downloadQueue) {
      if (download.status === 'pending') {
        await this.processDownload(download);
      }
    }
  }

  // Process a single download
  private async processDownload(download: any): Promise<void> {
    try {
      download.status = 'downloading';

      if (download.type === 'book') {
        await this.downloadBookContent(download.id);
      } else if (download.type === 'audiobook') {
        await this.downloadAudiobookContent(download.id);
      }

      download.status = 'completed';
      download.progress = 100;

      // Remove from current downloads
      this.currentDownloads.delete(download.id);
    } catch (error) {
      console.error(`Error processing ${download.type} download:`, error);
      download.status = 'failed';
      
      // Remove from current downloads
      this.currentDownloads.delete(download.id);
    }
  }

  // Download book content
  private async downloadBookContent(bookId: string): Promise<void> {
    try {
      // Get download URL from API
      const response = await apiClient.getBookContent(bookId);
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to get book content URL');
      }

      const contentUrl = response.data;
      const filePath = `${FileSystem.documentDirectory}books/${bookId}`;

      // Create download progress callback
      const progressCallback = (progress: number) => {
        const download = this.downloadQueue.find(d => d.id === bookId);
        if (download) {
          download.progress = progress;
        }
      };

      // Start download
      const downloadResult = await FileSystem.downloadAsync(
        contentUrl,
        filePath,
        {},
        progressCallback
      );

      if (downloadResult.status === 200) {
        // Save download metadata
        await secureStorage.saveDownloadedBook(bookId, {
          downloadedAt: new Date().toISOString(),
          fileSize: downloadResult.headers['content-length'],
        });
      } else {
        throw new Error(`Download failed with status ${downloadResult.status}`);
      }
    } catch (error) {
      console.error('Error downloading book content:', error);
      throw error;
    }
  }

  // Download audiobook content
  private async downloadAudiobookContent(bookId: string): Promise<void> {
    try {
      // Get audiobook chapters from API
      const response = await apiClient.getAudiobookChapters(bookId);
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to get audiobook chapters');
      }

      const chapters = response.data;

      // Download each chapter
      for (let i = 0; i < chapters.length; i++) {
        const chapter = chapters[i];
        
        if (chapter.audioUrl) {
          const filePath = `${FileSystem.documentDirectory}audiobooks/${bookId}_chapter_${i}`;
          
          // Create download progress callback
          const progressCallback = (progress: number) => {
            // Update overall progress
            const overallProgress = Math.round(((i + (progress / 100)) / chapters.length) * 100);
            const download = this.downloadQueue.find(d => d.id === bookId);
            if (download) {
              download.progress = overallProgress;
            }
          };

          // Start download
          const downloadResult = await FileSystem.downloadAsync(
            chapter.audioUrl,
            filePath,
            {},
            progressCallback
          );

          if (downloadResult.status !== 200) {
            throw new Error(`Chapter ${i} download failed with status ${downloadResult.status}`);
          }
        }
      }
    } catch (error) {
      console.error('Error downloading audiobook content:', error);
      throw error;
    }
  }

  // Cancel a download
  async cancelDownload(downloadId: string): Promise<void> {
    try {
      // Find and remove from queue
      this.downloadQueue = this.downloadQueue.filter(d => d.id !== downloadId);

      // Cancel current download if active
      const currentDownload = this.currentDownloads.get(downloadId);
      if (currentDownload) {
        currentDownload.cancel();
        this.currentDownloads.delete(downloadId);
      }
    } catch (error) {
      console.error('Error canceling download:', error);
    }
  }

  // Get download progress
  getDownloadProgress(downloadId: string): number {
    const download = this.downloadQueue.find(d => d.id === downloadId);
    return download ? download.progress : 0;
  }

  // Get download status
  getDownloadStatus(downloadId: string): string {
    const download = this.downloadQueue.find(d => d.id === downloadId);
    return download ? download.status : 'unknown';
  }

  // Get all downloads
  getDownloads(): any[] {
    return this.downloadQueue;
  }

  // Delete a downloaded item
  async deleteDownload(downloadId: string, type: 'book' | 'audiobook'): Promise<boolean> {
    try {
      let success = false;

      if (type === 'book') {
        const filePath = `${FileSystem.documentDirectory}books/${downloadId}`;
        const fileInfo = await FileSystem.getInfoAsync(filePath);
        
        if (fileInfo.exists) {
          await FileSystem.deleteAsync(filePath);
          await secureStorage.removeDownloadedBook(downloadId);
          success = true;
        }
      } else if (type === 'audiobook') {
        // Delete all chapter files
        const response = await apiClient.getAudiobookChapters(downloadId);
        if (response.success && response.data) {
          const chapters = response.data;
          
          for (let i = 0; i < chapters.length; i++) {
            const filePath = `${FileSystem.documentDirectory}audiobooks/${downloadId}_chapter_${i}`;
            const fileInfo = await FileSystem.getInfoAsync(filePath);
            
            if (fileInfo.exists) {
              await FileSystem.deleteAsync(filePath);
            }
          }
          success = true;
        }
      }

      // Remove from download queue
      this.downloadQueue = this.downloadQueue.filter(d => d.id !== downloadId);

      return success;
    } catch (error) {
      console.error('Error deleting download:', error);
      return false;
    }
  }

  // Get storage usage
  async getStorageUsage(): Promise<{ used: number; total: number; limit: number }> {
    try {
      // Get total storage info
      const totalStorage = await FileSystem.getTotalDiskCapacityAsync();
      const freeStorage = await FileSystem.getFreeDiskStorageAsync();
      const usedStorage = totalStorage - freeStorage;

      return {
        used: usedStorage,
        total: totalStorage,
        limit: this.downloadSettings.storageLimit * 1024 * 1024, // Convert MB to bytes
      };
    } catch (error) {
      console.error('Error getting storage usage:', error);
      return {
        used: 0,
        total: 0,
        limit: this.downloadSettings.storageLimit * 1024 * 1024,
      };
    }
  }

  // Clean up old downloads based on settings
  async cleanupDownloads(): Promise<void> {
    try {
      if (this.downloadSettings.deleteAfterRead) {
        // In a real implementation, you would check which books have been read
        // and delete them based on user settings
        console.log('Cleaning up old downloads...');
      }
    } catch (error) {
      console.error('Error cleaning up downloads:', error);
    }
  }
}

export const downloadService = new DownloadService();
