import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Slider,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Type, Sun, Moon, BookOpen, Eye } from 'lucide-react-native';

interface ReadingPreferences {
  fontSize: number;
  fontFamily: 'system' | 'serif' | 'dyslexic';
  theme: 'light' | 'dark' | 'sepia';
  lineSpacing: number;
  margins: number;
  brightness: number;
}

const fontFamilies = [
  { key: 'system', name: 'Système', preview: 'Aa' },
  { key: 'serif', name: 'Serif', preview: 'Aa' },
  { key: 'dyslexic', name: 'Dyslexique', preview: 'Aa' },
];

const themes = [
  { key: 'light', name: 'Clair', icon: Sun, colors: { bg: '#FFFFFF', text: '#000000' } },
  { key: 'sepia', name: 'Sépia', icon: BookOpen, colors: { bg: '#F7F3E9', text: '#5D4E37' } },
  { key: 'dark', name: 'Sombre', icon: Moon, colors: { bg: '#1C1C1E', text: '#FFFFFF' } },
];

export default function ReadingPreferences() {
  const router = useRouter();
  const [preferences, setPreferences] = useState<ReadingPreferences>({
    fontSize: 16,
    fontFamily: 'system',
    theme: 'light',
    lineSpacing: 1.5,
    margins: 20,
    brightness: 0.8,
  });

  const updatePreference = (key: keyof ReadingPreferences, value: any) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
  };

  const currentTheme = themes.find(t => t.key === preferences.theme)!;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.bg }]}>
      <StatusBar 
        barStyle={preferences.theme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={currentTheme.colors.bg} 
      />
      
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: preferences.theme === 'dark' ? '#3A3A3C' : '#E5E5EA' }]}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color={currentTheme.colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: currentTheme.colors.text }]}>Préférences de lecture</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Preview */}
        <View style={[styles.previewSection, { backgroundColor: currentTheme.colors.bg }]}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Aperçu</Text>
          <View style={[styles.previewContainer, { 
            backgroundColor: currentTheme.colors.bg,
            borderColor: preferences.theme === 'dark' ? '#3A3A3C' : '#E5E5EA'
          }]}>
            <Text style={[
              styles.previewText,
              {
                color: currentTheme.colors.text,
                fontSize: preferences.fontSize,
                fontFamily: preferences.fontFamily === 'serif' ? 'serif' : 'system',
                lineHeight: preferences.fontSize * preferences.lineSpacing,
                marginHorizontal: preferences.margins,
              }
            ]}>
              Il était une fois, dans une petite ville tranquille de France, un jeune homme nommé Pierre qui rêvait de grandes aventures. Chaque matin, il se levait avec l'espoir que ce jour serait différent des autres.
            </Text>
          </View>
        </View>

        {/* Font Size */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Type size={20} color={currentTheme.colors.text} />
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Taille de police</Text>
          </View>
          <View style={styles.sliderContainer}>
            <Text style={[styles.sliderLabel, { color: currentTheme.colors.text }]}>A</Text>
            <Slider
              style={styles.slider}
              minimumValue={12}
              maximumValue={24}
              value={preferences.fontSize}
              onValueChange={(value) => updatePreference('fontSize', Math.round(value))}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor={preferences.theme === 'dark' ? '#3A3A3C' : '#E5E5EA'}
              thumbStyle={styles.sliderThumb}
            />
            <Text style={[styles.sliderLabel, styles.largeLabel, { color: currentTheme.colors.text }]}>A</Text>
          </View>
          <Text style={[styles.valueText, { color: currentTheme.colors.text }]}>{preferences.fontSize}pt</Text>
        </View>

        {/* Font Family */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Police de caractères</Text>
          <View style={styles.optionsGrid}>
            {fontFamilies.map((font) => (
              <TouchableOpacity
                key={font.key}
                style={[
                  styles.optionButton,
                  { 
                    backgroundColor: preferences.theme === 'dark' ? '#2C2C2E' : '#F2F2F7',
                    borderColor: preferences.fontFamily === font.key ? '#007AFF' : 'transparent'
                  }
                ]}
                onPress={() => updatePreference('fontFamily', font.key)}
              >
                <Text style={[
                  styles.fontPreview,
                  { 
                    color: currentTheme.colors.text,
                    fontFamily: font.key === 'serif' ? 'serif' : 'system'
                  }
                ]}>
                  {font.preview}
                </Text>
                <Text style={[styles.optionLabel, { color: currentTheme.colors.text }]}>{font.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Theme */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Thème de lecture</Text>
          <View style={styles.optionsGrid}>
            {themes.map((theme) => (
              <TouchableOpacity
                key={theme.key}
                style={[
                  styles.themeButton,
                  { 
                    backgroundColor: theme.colors.bg,
                    borderColor: preferences.theme === theme.key ? '#007AFF' : '#E5E5EA'
                  }
                ]}
                onPress={() => updatePreference('theme', theme.key)}
              >
                <theme.icon size={20} color={theme.colors.text} />
                <Text style={[styles.themeLabel, { color: theme.colors.text }]}>{theme.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Line Spacing */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Espacement des lignes</Text>
          <View style={styles.sliderContainer}>
            <Text style={[styles.sliderLabel, { color: currentTheme.colors.text }]}>Serré</Text>
            <Slider
              style={styles.slider}
              minimumValue={1.2}
              maximumValue={2.0}
              value={preferences.lineSpacing}
              onValueChange={(value) => updatePreference('lineSpacing', Math.round(value * 10) / 10)}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor={preferences.theme === 'dark' ? '#3A3A3C' : '#E5E5EA'}
              thumbStyle={styles.sliderThumb}
            />
            <Text style={[styles.sliderLabel, { color: currentTheme.colors.text }]}>Large</Text>
          </View>
          <Text style={[styles.valueText, { color: currentTheme.colors.text }]}>{preferences.lineSpacing}x</Text>
        </View>

        {/* Margins */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Marges</Text>
          <View style={styles.sliderContainer}>
            <Text style={[styles.sliderLabel, { color: currentTheme.colors.text }]}>Étroites</Text>
            <Slider
              style={styles.slider}
              minimumValue={10}
              maximumValue={40}
              value={preferences.margins}
              onValueChange={(value) => updatePreference('margins', Math.round(value))}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor={preferences.theme === 'dark' ? '#3A3A3C' : '#E5E5EA'}
              thumbStyle={styles.sliderThumb}
            />
            <Text style={[styles.sliderLabel, { color: currentTheme.colors.text }]}>Larges</Text>
          </View>
          <Text style={[styles.valueText, { color: currentTheme.colors.text }]}>{preferences.margins}px</Text>
        </View>

        {/* Brightness */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Eye size={20} color={currentTheme.colors.text} />
            <Text style={[styles.sectionTitle, { color: currentTheme.colors.text }]}>Luminosité</Text>
          </View>
          <View style={styles.sliderContainer}>
            <Text style={[styles.sliderLabel, { color: currentTheme.colors.text }]}>Sombre</Text>
            <Slider
              style={styles.slider}
              minimumValue={0.3}
              maximumValue={1.0}
              value={preferences.brightness}
              onValueChange={(value) => updatePreference('brightness', Math.round(value * 10) / 10)}
              minimumTrackTintColor="#007AFF"
              maximumTrackTintColor={preferences.theme === 'dark' ? '#3A3A3C' : '#E5E5EA'}
              thumbStyle={styles.sliderThumb}
            />
            <Text style={[styles.sliderLabel, { color: currentTheme.colors.text }]}>Clair</Text>
          </View>
          <Text style={[styles.valueText, { color: currentTheme.colors.text }]}>{Math.round(preferences.brightness * 100)}%</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  
  // Preview
  previewSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  previewContainer: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 20,
    minHeight: 120,
  },
  previewText: {
    textAlign: 'justify',
  },
  
  // Sections
  section: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  
  // Sliders
  sliderContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  slider: {
    flex: 1,
    height: 40,
    marginHorizontal: 16,
  },
  sliderThumb: {
    backgroundColor: '#007AFF',
    width: 20,
    height: 20,
  },
  sliderLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  largeLabel: {
    fontSize: 18,
  },
  valueText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  
  // Options
  optionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  optionButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginHorizontal: 4,
    borderWidth: 2,
  },
  fontPreview: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  optionLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
  
  // Theme buttons
  themeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginHorizontal: 4,
    borderWidth: 2,
  },
  themeLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 8,
  },
});