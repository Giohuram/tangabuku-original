import { secureStorage } from './secureStorage';

// Reading Preferences Service
class ReadingPreferencesService {
  private preferences: any = {
    fontSize: 16,
    fontFamily: 'System',
    theme: 'light',
    lineHeight: 1.5,
    margin: 20,
    textAlign: 'justify',
    autoScroll: false,
    scrollSpeed: 5,
  };

  constructor() {
    this.loadPreferences();
  }

  // Load preferences from secure storage
  private async loadPreferences(): Promise<void> {
    try {
      const savedPreferences = await secureStorage.getReadingPreferences();
      if (savedPreferences) {
        this.preferences = { ...this.preferences, ...savedPreferences };
      }
    } catch (error) {
      console.error('Error loading reading preferences:', error);
    }
  }

  // Save preferences to secure storage
  private async savePreferences(): Promise<void> {
    try {
      await secureStorage.saveReadingPreferences(this.preferences);
    } catch (error) {
      console.error('Error saving reading preferences:', error);
    }
  }

  // Get all preferences
  getPreferences(): any {
    return { ...this.preferences };
  }

  // Get a specific preference
  getPreference(key: string): any {
    return this.preferences[key];
  }

  // Update preferences
  async updatePreferences(newPreferences: Partial<any>): Promise<void> {
    this.preferences = { ...this.preferences, ...newPreferences };
    await this.savePreferences();
  }

  // Update a single preference
  async updatePreference(key: string, value: any): Promise<void> {
    this.preferences[key] = value;
    await this.savePreferences();
  }

  // Reset to default preferences
  async resetToDefaults(): Promise<void> {
    this.preferences = {
      fontSize: 16,
      fontFamily: 'System',
      theme: 'light',
      lineHeight: 1.5,
      margin: 20,
      textAlign: 'justify',
      autoScroll: false,
      scrollSpeed: 5,
    };
    await this.savePreferences();
  }

  // Get theme-specific styles
  getThemeStyles() {
    const themes: Record<string, any> = {
      light: {
        backgroundColor: '#FFFFFF',
        textColor: '#000000',
        highlightColors: ['#FFEB3B', '#4CAF50', '#2196F3', '#FF9800'],
      },
      dark: {
        backgroundColor: '#121212',
        textColor: '#FFFFFF',
        highlightColors: ['#FFEB3B', '#4CAF50', '#2196F3', '#FF9800'],
      },
      sepia: {
        backgroundColor: '#F4ECD8',
        textColor: '#5B4636',
        highlightColors: ['#D4A017', '#3A7D34', '#1E5BC6', '#D2691E'],
      },
    };

    return themes[this.preferences.theme] || themes.light;
  }

  // Get font size options
  getFontSizeOptions() {
    return [
      { label: 'Très petit', value: 12 },
      { label: 'Petit', value: 14 },
      { label: 'Normal', value: 16 },
      { label: 'Grand', value: 18 },
      { label: 'Très grand', value: 20 },
      { label: 'Énorme', value: 24 },
    ];
  }

  // Get font family options
  getFontFamilyOptions() {
    return [
      { label: 'Système', value: 'System' },
      { label: 'Helvetica', value: 'Helvetica' },
      { label: 'Times New Roman', value: 'Times New Roman' },
      { label: 'Arial', value: 'Arial' },
      { label: 'Georgia', value: 'Georgia' },
    ];
  }

  // Get theme options
  getThemeOptions() {
    return [
      { label: 'Clair', value: 'light' },
      { label: 'Sombre', value: 'dark' },
      { label: 'Sépia', value: 'sepia' },
    ];
  }

  // Get text alignment options
  getTextAlignOptions() {
    return [
      { label: 'Gauche', value: 'left' },
      { label: 'Justifié', value: 'justify' },
      { label: 'Centré', value: 'center' },
    ];
  }

  // Apply preferences to a text style
  applyToTextStyle(baseStyle: any = {}) {
    return {
      ...baseStyle,
      fontSize: this.preferences.fontSize,
      fontFamily: this.preferences.fontFamily,
      lineHeight: this.preferences.fontSize * this.preferences.lineHeight,
      textAlign: this.preferences.textAlign,
      marginHorizontal: this.preferences.margin,
    };
  }

  // Apply theme to a container style
  applyToContainerStyle(baseStyle: any = {}) {
    const themeStyles = this.getThemeStyles();
    return {
      ...baseStyle,
      backgroundColor: themeStyles.backgroundColor,
    };
  }

  // Apply text color based on theme
  applyTextColor(baseStyle: any = {}) {
    const themeStyles = this.getThemeStyles();
    return {
      ...baseStyle,
      color: themeStyles.textColor,
    };
  }
}

export const readingPreferencesService = new ReadingPreferencesService();
