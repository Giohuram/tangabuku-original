import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import * as Haptics from 'expo-haptics';

// Utility Service
export class UtilsService {
  // Format file size for display
  static formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  // Format date for display
  static formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  // Format time for display
  static formatTime(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    
    let result = '';
    if (hrs > 0) {
      result += hrs.toString().padStart(2, '0') + ':';
    }
    result += mins.toString().padStart(2, '0') + ':' + secs.toString().padStart(2, '0');
    
    return result;
  }

  // Generate a random ID
  static generateId(): string {
    return Math.random().toString(36).substring(2, 15) + 
           Math.random().toString(36).substring(2, 15);
  }

  // Truncate text with ellipsis
  static truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  // Share content
  static async shareContent(content: string, title?: string): Promise<boolean> {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        console.warn('Sharing is not available on this device');
        return false;
      }

      await Sharing.shareAsync('text/plain', {
        dialogTitle: title || 'Partager',
        mimeType: 'text/plain',
        UTI: 'public.text',
        string: content,
      });
      
      return true;
    } catch (error) {
      console.error('Error sharing content:', error);
      return false;
    }
  }

  // Share a file
  static async shareFile(filePath: string, mimeType: string): Promise<boolean> {
    try {
      if (!(await Sharing.isAvailableAsync())) {
        console.warn('Sharing is not available on this device');
        return false;
      }

      await Sharing.shareAsync(filePath, {
        mimeType,
        dialogTitle: 'Partager le fichier',
      });
      
      return true;
    } catch (error) {
      console.error('Error sharing file:', error);
      return false;
    }
  }

  // Trigger haptic feedback
  static async triggerHapticFeedback(style: 'selection' | 'impact' | 'notification' = 'selection'): Promise<void> {
    try {
      switch (style) {
        case 'selection':
          await Haptics.selectionAsync();
          break;
        case 'impact':
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          break;
        case 'notification':
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          break;
      }
    } catch (error) {
      console.error('Error triggering haptic feedback:', error);
    }
  }

  // Validate email format
  static validateEmail(email: string): boolean {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  }

  // Validate password strength
  static validatePassword(password: string): { isValid: boolean; message: string } {
    if (password.length < 6) {
      return { 
        isValid: false, 
        message: 'Le mot de passe doit contenir au moins 6 caractères' 
      };
    }
    
    if (!/[A-Z]/.test(password)) {
      return { 
        isValid: false, 
        message: 'Le mot de passe doit contenir au moins une majuscule' 
      };
    }
    
    if (!/[0-9]/.test(password)) {
      return { 
        isValid: false, 
        message: 'Le mot de passe doit contenir au moins un chiffre' 
      };
    }
    
    return { isValid: true, message: 'Mot de passe valide' };
  }

  // Calculate reading progress percentage
  static calculateProgress(current: number, total: number): number {
    if (total <= 0) return 0;
    return Math.round((current / total) * 100);
  }

  // Get progress color based on percentage
  static getProgressColor(percentage: number): string {
    if (percentage < 30) return '#FF5252';
    if (percentage < 70) return '#FFD740';
    return '#4CAF50';
  }

  // Get book genre icon
  static getGenreIcon(genre: string): string {
    const genreIcons: Record<string, string> = {
      'fiction': 'book-open',
      'non-fiction': 'book',
      'biography': 'user',
      'history': 'globe',
      'science': 'flask',
      'fantasy': 'star',
      'mystery': 'eye',
      'romance': 'heart',
      'thriller': 'zap',
      'horror': 'moon',
      'sci-fi': 'rocket',
      'poetry': 'feather',
      'drama': 'theater',
      'adventure': 'compass',
      'children': 'baby',
      'young-adult': 'smile',
      'self-help': 'target',
      'business': 'briefcase',
      'travel': 'map',
      'cooking': 'utensils',
    };
    
    return genreIcons[genre.toLowerCase()] || 'book';
  }

  // Get reading plan status text
  static getReadingPlanStatusText(plan: any): string {
    if (plan.isCompleted) return 'Terminé';
    if (!plan.isActive) return 'Inactif';
    return `${plan.completedBooks?.length || 0}/${plan.targetBookCount} livres`;
  }

  // Get reading plan status color
  static getReadingPlanStatusColor(plan: any): string {
    if (plan.isCompleted) return '#4CAF50';
    if (!plan.isActive) return '#9E9E9E';
    const progress = plan.completedBooks?.length || 0;
    const target = plan.targetBookCount;
    if (progress === 0) return '#FF5252';
    if (progress < target / 2) return '#FFD740';
    return '#4CAF50';
  }

  // Format number for display
  static formatNumber(num: number): string {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
  }

  // Get user avatar initials
  static getAvatarInitials(name: string): string {
    if (!name) return '';
    const names = name.split(' ');
    let initials = names[0].substring(0, 1).toUpperCase();
    
    if (names.length > 1) {
      initials += names[names.length - 1].substring(0, 1).toUpperCase();
    }
    
    return initials;
  }

  // Get random color for avatar
  static getRandomAvatarColor(): string {
    const colors = [
      '#FF5252', '#FF4081', '#E040FB', '#7C4DFF',
      '#536DFE', '#448AFF', '#40C4FF', '#18FFFF',
      '#64FFDA', '#69F0AE', '#B2FF59', '#EEFF41',
      '#FFFF00', '#FFD740', '#FFAB40', '#FF6E40'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}
