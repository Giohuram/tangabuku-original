import * as FileSystem from 'expo-file-system';
import * as Audio from 'expo-av';
import { apiClient } from './api';
import { secureStorage } from './secureStorage';

// Audiobook Service
class AudiobookService {
  private sound: Audio.Sound | null = null;
  private isPlaying: boolean = false;
  private currentPosition: number = 0;
  private duration: number = 0;
  private currentBookId: string | null = null;
  private currentChapter: number = 0;
  private playbackSpeed: number = 1.0;
  private volume: number = 1.0;

  private readonly AUDIOBOOKS_DIR = `${FileSystem.documentDirectory}audiobooks/`;

  constructor() {
    this.initializeDirectory();
  }

  private async initializeDirectory(): Promise<void> {
    try {
      const dirInfo = await FileSystem.getInfoAsync(this.AUDIOBOOKS_DIR);
      if (!dirInfo.exists) {
        await FileSystem.makeDirectoryAsync(this.AUDIOBOOKS_DIR, { intermediates: true });
      }
    } catch (error) {
      console.error('Error initializing audiobooks directory:', error);
    }
  }

  // Initialize audio playback
  async initializeAudio(): Promise<void> {
    try {
      await Audio.Audio.setAudioModeAsync({
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        playThroughEarpieceAndroid: false,
      });
    } catch (error) {
      console.error('Error initializing audio:', error);
    }
  }

  // Load an audiobook for playback
  async loadAudiobook(bookId: string, chapter: number = 0): Promise<boolean> {
    try {
      // Get audiobook data from API
      const response = await apiClient.getAudiobook(bookId);
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to get audiobook data');
      }

      const audiobookData = response.data;
      
      // Check if audiobook is downloaded
      const isDownloaded = await this.isAudiobookDownloaded(bookId);
      let audioUrl: string;

      if (isDownloaded) {
        // Use local file
        audioUrl = `${this.AUDIOBOOKS_DIR}${bookId}_chapter_${chapter}`;
      } else {
        // Use remote URL (would need to implement streaming)
        // For now, we'll assume we have a URL from the API
        audioUrl = audiobookData.chapters[chapter]?.audioUrl;
        if (!audioUrl) {
          throw new Error('No audio URL available for this chapter');
        }
      }

      // Unload previous sound if exists
      if (this.sound) {
        await this.sound.unloadAsync();
      }

      // Create new sound object
      const { sound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { 
          progressUpdateIntervalMillis: 1000,
          positionMillis: this.currentPosition 
        }
      );

      this.sound = sound;
      this.currentBookId = bookId;
      this.currentChapter = chapter;

      // Set up playback listeners
      this.sound.setOnPlaybackStatusUpdate(this.onPlaybackStatusUpdate);

      // Apply current settings
      await this.sound.setRateAsync(this.playbackSpeed, true);
      await this.sound.setVolumeAsync(this.volume);

      return true;
    } catch (error) {
      console.error('Error loading audiobook:', error);
      return false;
    }
  }

  // Play audiobook
  async play(): Promise<boolean> {
    try {
      if (this.sound) {
        await this.sound.playAsync();
        this.isPlaying = true;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error playing audiobook:', error);
      return false;
    }
  }

  // Pause audiobook
  async pause(): Promise<boolean> {
    try {
      if (this.sound) {
        await this.sound.pauseAsync();
        this.isPlaying = false;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error pausing audiobook:', error);
      return false;
    }
  }

  // Stop audiobook
  async stop(): Promise<boolean> {
    try {
      if (this.sound) {
        await this.sound.stopAsync();
        this.isPlaying = false;
        this.currentPosition = 0;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error stopping audiobook:', error);
      return false;
    }
  }

  // Seek to position
  async seekTo(position: number): Promise<boolean> {
    try {
      if (this.sound) {
        await this.sound.setPositionAsync(position);
        this.currentPosition = position;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error seeking audiobook:', error);
      return false;
    }
  }

  // Set playback speed
  async setPlaybackSpeed(speed: number): Promise<boolean> {
    try {
      if (this.sound) {
        await this.sound.setRateAsync(speed, true);
        this.playbackSpeed = speed;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error setting playback speed:', error);
      return false;
    }
  }

  // Set volume
  async setVolume(volume: number): Promise<boolean> {
    try {
      if (this.sound) {
        await this.sound.setVolumeAsync(volume);
        this.volume = volume;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error setting volume:', error);
      return false;
    }
  }

  // Skip to next chapter
  async nextChapter(): Promise<boolean> {
    try {
      if (this.currentBookId) {
        // Get chapter info from API
        const response = await apiClient.getAudiobookChapters(this.currentBookId);
        if (response.success && response.data) {
          const chapters = response.data;
          if (this.currentChapter < chapters.length - 1) {
            const nextChapter = this.currentChapter + 1;
            await this.stop();
            const loaded = await this.loadAudiobook(this.currentBookId, nextChapter);
            if (loaded) {
              await this.play();
              return true;
            }
          }
        }
      }
      return false;
    } catch (error) {
      console.error('Error skipping to next chapter:', error);
      return false;
    }
  }

  // Skip to previous chapter
  async previousChapter(): Promise<boolean> {
    try {
      if (this.currentBookId && this.currentChapter > 0) {
        const prevChapter = this.currentChapter - 1;
        await this.stop();
        const loaded = await this.loadAudiobook(this.currentBookId, prevChapter);
        if (loaded) {
          await this.play();
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Error skipping to previous chapter:', error);
      return false;
    }
  }

  // Download audiobook chapter
  async downloadAudiobookChapter(bookId: string, chapter: number): Promise<boolean> {
    try {
      // Get download URL from API
      const response = await apiClient.getAudiobook(bookId);
      if (!response.success || !response.data) {
        throw new Error(response.error || 'Failed to get audiobook data');
      }

      const audiobookData = response.data;
      const chapterData = audiobookData.chapters[chapter];
      
      if (!chapterData || !chapterData.audioUrl) {
        throw new Error('No audio URL available for this chapter');
      }

      const filePath = `${this.AUDIOBOOKS_DIR}${bookId}_chapter_${chapter}`;
      
      // Download the chapter
      const downloadResult = await FileSystem.downloadAsync(
        chapterData.audioUrl,
        filePath
      );
      
      if (downloadResult.status !== 200) {
        throw new Error(`Download failed with status ${downloadResult.status}`);
      }

      return true;
    } catch (error) {
      console.error('Error downloading audiobook chapter:', error);
      return false;
    }
  }

  // Check if audiobook is downloaded
  async isAudiobookDownloaded(bookId: string): Promise<boolean> {
    try {
      // For simplicity, we'll check if the first chapter exists
      // In a real implementation, you'd check all chapters
      const filePath = `${this.AUDIOBOOKS_DIR}${bookId}_chapter_0`;
      const fileInfo = await FileSystem.getInfoAsync(filePath);
      return fileInfo.exists;
    } catch (error) {
      console.error('Error checking if audiobook is downloaded:', error);
      return false;
    }
  }

  // Delete downloaded audiobook
  async deleteAudiobook(bookId: string): Promise<boolean> {
    try {
      // Get chapter info from API to know how many chapters to delete
      const response = await apiClient.getAudiobookChapters(bookId);
      if (response.success && response.data) {
        const chapters = response.data;
        
        // Delete all chapter files
        for (let i = 0; i < chapters.length; i++) {
          const filePath = `${this.AUDIOBOOKS_DIR}${bookId}_chapter_${i}`;
          const fileInfo = await FileSystem.getInfoAsync(filePath);
          
          if (fileInfo.exists) {
            await FileSystem.deleteAsync(filePath);
          }
        }
        
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting audiobook:', error);
      return false;
    }
  }

  // Playback status update handler
  private onPlaybackStatusUpdate = (status: any) => {
    if (status.isLoaded) {
      this.currentPosition = status.positionMillis;
      this.duration = status.durationMillis || 0;
      this.isPlaying = status.isPlaying;

      // Save progress
      if (this.currentBookId) {
        this.saveAudiobookProgress();
      }
    }
  };

  // Save audiobook progress
  private async saveAudiobookProgress(): Promise<void> {
    try {
      if (this.currentBookId) {
        await apiClient.updateAudiobookProgress(this.currentBookId, {
          chapter: this.currentChapter,
          position: this.currentPosition,
          duration: this.duration,
        });
      }
    } catch (error) {
      console.error('Error saving audiobook progress:', error);
    }
  }

  // Get current playback status
  getPlaybackStatus() {
    return {
      isPlaying: this.isPlaying,
      currentPosition: this.currentPosition,
      duration: this.duration,
      currentChapter: this.currentChapter,
      playbackSpeed: this.playbackSpeed,
      volume: this.volume,
    };
  }

  // Cleanup resources
  async cleanup(): Promise<void> {
    try {
      if (this.sound) {
        await this.sound.unloadAsync();
        this.sound = null;
      }
      this.currentBookId = null;
    } catch (error) {
      console.error('Error cleaning up audiobook service:', error);
    }
  }
}

export const audiobookService = new AudiobookService();
