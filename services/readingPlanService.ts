import { apiClient } from './api';
import { secureStorage } from './secureStorage';
import * as Notifications from 'expo-notifications';

// Reading Plan Service
class ReadingPlanService {
  private readingPlans: any[] = [];
  private notificationInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeNotifications();
  }

  // Initialize notifications for reading reminders
  private async initializeNotifications(): Promise<void> {
    // Request notification permissions
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Notification permissions not granted');
      return;
    }

    // Set up notification handler
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });
  }

  // Load reading plans from API
  async loadReadingPlans(): Promise<boolean> {
    try {
      const response = await apiClient.getReadingPlans();
      if (response.success && response.data) {
        this.readingPlans = response.data;
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error loading reading plans:', error);
      return false;
    }
  }

  // Create a new reading plan
  async createReadingPlan(planData: Partial<any>): Promise<any | null> {
    try {
      const response = await apiClient.createReadingPlan(planData);
      if (response.success && response.data) {
        // Add to local cache
        this.readingPlans.push(response.data);
        // Schedule notifications
        this.scheduleReadingReminders(response.data);
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error creating reading plan:', error);
      return null;
    }
  }

  // Update an existing reading plan
  async updateReadingPlan(planId: string, planData: Partial<any>): Promise<any | null> {
    try {
      const response = await apiClient.updateReadingPlan(planId, planData);
      if (response.success && response.data) {
        // Update in local cache
        const index = this.readingPlans.findIndex(plan => plan.id === planId);
        if (index !== -1) {
          this.readingPlans[index] = response.data;
        }
        // Reschedule notifications
        this.scheduleReadingReminders(response.data);
        return response.data;
      }
      return null;
    } catch (error) {
      console.error('Error updating reading plan:', error);
      return null;
    }
  }

  // Delete a reading plan
  async deleteReadingPlan(planId: string): Promise<boolean> {
    try {
      const response = await apiClient.deleteReadingPlan(planId);
      if (response.success) {
        // Remove from local cache
        this.readingPlans = this.readingPlans.filter(plan => plan.id !== planId);
        // Cancel notifications
        this.cancelReadingReminders(planId);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting reading plan:', error);
      return false;
    }
  }

  // Update reading progress for a plan
  async updateReadingProgress(planId: string, bookId: string): Promise<boolean> {
    try {
      // Get current progress
      const progressResponse = await apiClient.getReadingPlanProgress(planId);
      let progress = progressResponse.success ? progressResponse.data : {
        completedBooks: [],
        progress: 0,
      };

      // Add book to completed books if not already there
      if (!progress.completedBooks.includes(bookId)) {
        progress.completedBooks.push(bookId);
        
        // Update progress percentage
        const plan = this.readingPlans.find(p => p.id === planId);
        if (plan) {
          progress.progress = Math.round(
            (progress.completedBooks.length / plan.targetBookCount) * 100
          );
        }

        // Save updated progress
        const updateResponse = await apiClient.updateReadingPlanProgress(planId, progress);
        return updateResponse.success;
      }
      
      return true;
    } catch (error) {
      console.error('Error updating reading progress:', error);
      return false;
    }
  }

  // Get all reading plans
  getReadingPlans(): any[] {
    return this.readingPlans;
  }

  // Get a specific reading plan
  getReadingPlan(planId: string): any | undefined {
    return this.readingPlans.find(plan => plan.id === planId);
  }

  // Schedule reading reminders
  private async scheduleReadingReminders(plan: any): Promise<void> {
    try {
      // Cancel existing notifications for this plan
      this.cancelReadingReminders(plan.id);

      // Schedule new notifications
      if (plan.reminderEnabled && plan.reminderTime) {
        // Parse reminder time
        const [hours, minutes] = plan.reminderTime.split(':').map(Number);
        
        // Schedule daily notification
        await Notifications.scheduleNotificationAsync({
          content: {
            title: 'Plan de lecture',
            body: `N'oubliez pas votre objectif de lecture: ${plan.title}`,
            data: { planId: plan.id },
          },
          trigger: {
            hour: hours,
            minute: minutes,
            repeats: true,
          },
        });
      }
    } catch (error) {
      console.error('Error scheduling reading reminders:', error);
    }
  }

  // Cancel reading reminders
  private async cancelReadingReminders(planId: string): Promise<void> {
    try {
      // Get all scheduled notifications
      const notifications = await Notifications.getAllScheduledNotificationsAsync();
      
      // Cancel notifications for this plan
      for (const notification of notifications) {
        if (notification.content.data?.planId === planId) {
          await Notifications.cancelScheduledNotificationAsync(notification.identifier);
        }
      }
    } catch (error) {
      console.error('Error canceling reading reminders:', error);
    }
  }

  // Get reading statistics
  async getReadingStatistics(): Promise<any> {
    try {
      // Calculate statistics from reading plans
      let totalBooks = 0;
      let completedBooks = 0;
      let activePlans = 0;
      let completedPlans = 0;

      for (const plan of this.readingPlans) {
        if (plan.isActive) {
          activePlans++;
          totalBooks += plan.targetBookCount;
          completedBooks += plan.completedBooks?.length || 0;
        }
        
        if (plan.isCompleted) {
          completedPlans++;
        }
      }

      return {
        totalBooks,
        completedBooks,
        activePlans,
        completedPlans,
        completionRate: totalBooks > 0 ? Math.round((completedBooks / totalBooks) * 100) : 0,
      };
    } catch (error) {
      console.error('Error getting reading statistics:', error);
      return {
        totalBooks: 0,
        completedBooks: 0,
        activePlans: 0,
        completedPlans: 0,
        completionRate: 0,
      };
    }
  }

  // Get genre-based reading suggestions
  async getReadingSuggestions(): Promise<any[]> {
    try {
      // Get user's reading history
      const libraryResponse = await apiClient.getUserLibrary();
      const library = libraryResponse.success ? libraryResponse.data : [];

      // Count books by genre
      const genreCount: Record<string, number> = {};
      
      for (const book of library) {
        if (book.genre) {
          for (const genre of book.genre) {
            genreCount[genre] = (genreCount[genre] || 0) + 1;
          }
        }
      }

      // Sort genres by count
      const sortedGenres = Object.entries(genreCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([genre]) => genre);

      // Get suggested books based on top genres
      const booksResponse = await apiClient.getBooks();
      const allBooks = booksResponse.success ? booksResponse.data : [];

      // Filter books by top genres
      const suggestedBooks = allBooks.filter(book => 
        book.genre?.some(genre => sortedGenres.includes(genre))
      ).slice(0, 10);

      return suggestedBooks;
    } catch (error) {
      console.error('Error getting reading suggestions:', error);
      return [];
    }
  }

  // Cleanup
  async cleanup(): Promise<void> {
    if (this.notificationInterval) {
      clearInterval(this.notificationInterval);
    }
  }
}

export const readingPlanService = new ReadingPlanService();
