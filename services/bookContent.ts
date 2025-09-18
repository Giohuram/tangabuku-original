import * as FileSystem from 'expo-file-system';
import * as Crypto from 'expo-crypto';
import { apiClient } from './api';
import { secureStorage } from './secureStorage';

// Book Content Service
class BookContentService {
  private readonly BOOKS_DIR = `${FileSystem.documentDirectory}books/`;
  private readonly TEMP_DIR = `${FileSystem.cacheDirectory}temp/`;

  constructor() {
    this.initializeDirectories();
  }

  private async initializeDirectories(): Promise<void> {
    try {
      // Create books directory if it doesn't exist
      const booksDirInfo = await FileSystem.getInfoAsync(this.BOOKS_DIR);
      if (!booksDirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.BOOKS_DIR, { intermediates: true });
      }

      // Create temp directory if it doesn't exist
      const tempDirInfo = await FileSystem.getInfoAsync(this.TEMP_DIR);
      if (!tempDirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.TEMP_DIR, { intermediates: true });
      }
    } catch (error) {
      console.error('Error initializing directories:', error);
    }
  }

  // Download and securely store a book
  async downloadBook(bookId: string): Promise<boolean> {
    try {
      // Get download URL from API
      const response = await apiClient.getBookContent(bookId);
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to get book content');
      }

      const contentUrl = response.data;
      const filePath = `${this.BOOKS_DIR}${bookId}`;

      // Download the book content
      const downloadResult = await FileSystem.downloadAsync(contentUrl, filePath);
      
      if (downloadResult.status !== 200) {
        throw new Error(`Download failed with status ${downloadResult.status}`);
      }

      // Save download metadata
      await secureStorage.saveDownloadedBook(bookId, {
        downloadedAt: new Date().toISOString(),
        fileSize: downloadResult.headers['content-length'],
        // Store encrypted metadata
      });

      return true;
    } catch (error) {
      console.error('Error downloading book:', error);
      return false;
    }
  }

  // Get book content for reading
  async getBookContent(bookId: string): Promise<string | null> {
    try {
      const filePath = `${this.BOOKS_DIR}${bookId}`;
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      
      if (!fileInfo.exists) {
        // Try to download the book first
        const downloaded = await this.downloadBook(bookId);
        if (!downloaded) {
          return null;
        }
      }

      // Read the book content
      const content = await FileSystem.readAsStringAsync(filePath);
      
      // In a real implementation, you would decrypt the content here
      // For now, we'll just return it as is
      return content;
    } catch (error) {
      console.error('Error getting book content:', error);
      return null;
    }
  }

  // Delete a downloaded book
  async deleteBook(bookId: string): Promise<boolean> {
    try {
      const filePath = `${this.BOOKS_DIR}${bookId}`;
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      
      if (fileInfo.exists) {
        await FileSystem.deleteAsync(filePath);
      }

      // Remove download metadata
      await secureStorage.removeDownloadedBook(bookId);

      return true;
    } catch (error) {
      console.error('Error deleting book:', error);
      return false;
    }
  }

  // Check if a book is downloaded
  async isBookDownloaded(bookId: string): Promise<boolean> {
    try {
      const filePath = `${this.BOOKS_DIR}${bookId}`;
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      return fileInfo.exists;
    } catch (error) {
      console.error('Error checking if book is downloaded:', error);
      return false;
    }
  }

  // Get download progress for a book
  async getDownloadProgress(bookId: string): Promise<number | null> {
    try {
      // In a real implementation, you would track actual download progress
      // For now, we'll check if the book is downloaded
      const isDownloaded = await this.isBookDownloaded(bookId);
      return isDownloaded ? 100 : null;
    } catch (error) {
      console.error('Error getting download progress:', error);
      return null;
    }
  }

  // Encrypt book content (simplified implementation)
  private async encryptContent(content: string, key: string): Promise<string> {
    // In a real implementation, you would use proper encryption
    // This is a placeholder for demonstration
    return content;
  }

  // Decrypt book content (simplified implementation)
  private async decryptContent(encryptedContent: string, key: string): Promise<string> {
    // In a real implementation, you would use proper decryption
    // This is a placeholder for demonstration
    return encryptedContent;
  }

  // Generate a unique key for a book
  private async generateBookKey(bookId: string): Promise<string> {
    // In a real implementation, you would generate a secure key
    // This is a placeholder for demonstration
    return `key_${bookId}`;
  }
}

export const bookContentService = new BookContentService();
