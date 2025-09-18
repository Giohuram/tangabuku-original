import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  ScrollView,
  Animated,
  PanResponder,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, BookOpen, Type, Sun, Moon, Bookmark, MoveHorizontal as MoreHorizontal, Search } from 'lucide-react-native';

const { width, height } = Dimensions.get('window');

interface ReadingPreferences {
  fontSize: number;
  theme: 'light' | 'dark' | 'sepia';
  fontFamily: 'system' | 'serif' | 'dyslexic';
}

const themes = {
  light: {
    background: '#FFFFFF',
    text: '#000000',
    secondary: '#8E8E93',
  },
  dark: {
    background: '#1C1C1E',
    text: '#FFFFFF',
    secondary: '#8E8E93',
  },
  sepia: {
    background: '#F7F3E9',
    text: '#5D4E37',
    secondary: '#8B7355',
  },
};

// Sample book content - in real app, this would come from backend
const bookContent = `Chapitre 1 - Le Départ

Il était une fois, dans une petite ville tranquille de France, un jeune homme nommé Pierre qui rêvait de grandes aventures. Chaque matin, il se levait avec l'espoir que ce jour serait différent des autres.

Pierre travaillait dans une petite librairie du centre-ville, entouré de milliers d'histoires qui l'emmenaient en voyage sans qu'il ait besoin de quitter sa chaise. Mais au fond de lui, il savait qu'il était temps de vivre sa propre histoire.

Un matin de printemps, alors que les premiers rayons du soleil perçaient à travers les fenêtres poussiéreuses de la librairie, Pierre découvrit une lettre mystérieuse glissée entre les pages d'un vieux livre de poésie.

La lettre était écrite d'une main élégante, à l'encre bleue qui avait légèrement bavé avec le temps. Elle disait simplement : "Si vous cherchez l'aventure, rendez-vous au café de la place principale à midi. Venez seul."

Pierre sentit son cœur s'accélérer. Était-ce le signe qu'il attendait depuis si longtemps ? Il regarda l'horloge murale - il était déjà onze heures et demie. Il n'avait que trente minutes pour prendre la décision la plus importante de sa vie.

Sans réfléchir davantage, Pierre ferma la librairie, prit sa veste et se dirigea vers la place principale. Le café était bondé comme d'habitude, mais il repéra immédiatement une femme élégante assise seule près de la fenêtre, un livre ouvert devant elle.

Elle leva les yeux quand il s'approcha et sourit. "Vous devez être Pierre", dit-elle d'une voix douce mais assurée. "Je m'appelle Claire, et j'ai une proposition à vous faire."`;

export default function Reader() {
  const params = useLocalSearchParams();
  const router = useRouter();
  const [showControls, setShowControls] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages] = useState(24);
  const [isBookmarked, setIsBookmarked] = useState(false);
  
  const [preferences, setPreferences] = useState<ReadingPreferences>({
    fontSize: 16,
    theme: 'light',
    fontFamily: 'system',
  });

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const settingsAnim = useRef(new Animated.Value(-300)).current;

  const currentTheme = themes[preferences.theme];

  const toggleControls = () => {
    setShowControls(!showControls);
    Animated.timing(fadeAnim, {
      toValue: showControls ? 0 : 1,
      duration: 200,
      useNativeDriver: true,
    }).start();
  };

  const toggleSettings = () => {
    setShowSettings(!showSettings);
    Animated.timing(settingsAnim, {
      toValue: showSettings ? -300 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const panResponder = PanResponder.create({
    onMoveShouldSetPanResponder: (evt, gestureState) => {
      return Math.abs(gestureState.dx) > 20;
    },
    onPanResponderMove: (evt, gestureState) => {
      // Handle page turn gesture
    },
    onPanResponderRelease: (evt, gestureState) => {
      if (gestureState.dx > 50 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else if (gestureState.dx < -50 && currentPage < totalPages) {
        setCurrentPage(currentPage + 1);
      }
    },
  });

  const updateFontSize = (delta: number) => {
    const newSize = Math.max(12, Math.min(24, preferences.fontSize + delta));
    setPreferences({ ...preferences, fontSize: newSize });
  };

  const changeTheme = (theme: ReadingPreferences['theme']) => {
    setPreferences({ ...preferences, theme });
  };

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.background }]}>
      <StatusBar 
        barStyle={preferences.theme === 'dark' ? 'light-content' : 'dark-content'} 
        backgroundColor={currentTheme.background} 
      />
      
      {/* Header Controls */}
      <Animated.View 
        style={[
          styles.header, 
          { 
            backgroundColor: currentTheme.background,
            opacity: fadeAnim,
            transform: [{
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [-100, 0],
              })
            }]
          }
        ]}
      >
        <SafeAreaView>
          <View style={styles.headerContent}>
            <TouchableOpacity 
              style={styles.headerButton} 
              onPress={() => router.back()}
            >
              <ArrowLeft size={24} color={currentTheme.text} />
            </TouchableOpacity>
            
            <View style={styles.bookInfo}>
              <Text style={[styles.bookTitle, { color: currentTheme.text }]} numberOfLines={1}>
                {params.title}
              </Text>
              <Text style={[styles.bookAuthor, { color: currentTheme.secondary }]} numberOfLines={1}>
                {params.author}
              </Text>
            </View>

            <View style={styles.headerButtons}>
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={() => setIsBookmarked(!isBookmarked)}
              >
                <Bookmark 
                  size={24} 
                  color={isBookmarked ? '#007AFF' : currentTheme.text}
                  fill={isBookmarked ? '#007AFF' : 'none'}
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerButton}>
                <Search size={24} color={currentTheme.text} />
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.headerButton}
                onPress={toggleSettings}
              >
                <MoreHorizontal size={24} color={currentTheme.text} />
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Animated.View>

      {/* Reading Content */}
      <TouchableOpacity 
        style={styles.readingArea}
        onPress={toggleControls}
        activeOpacity={1}
        {...panResponder.panHandlers}
      >
        <ScrollView 
          style={styles.contentScroll}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <Text style={[
            styles.content, 
            { 
              color: currentTheme.text,
              fontSize: preferences.fontSize,
              lineHeight: preferences.fontSize * 1.6,
              fontFamily: preferences.fontFamily === 'serif' ? 'serif' : 'system',
            }
          ]}>
            {bookContent}
          </Text>
        </ScrollView>
      </TouchableOpacity>

      {/* Bottom Controls */}
      <Animated.View 
        style={[
          styles.bottomControls, 
          { 
            backgroundColor: currentTheme.background,
            opacity: fadeAnim,
            transform: [{
              translateY: fadeAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [100, 0],
              })
            }]
          }
        ]}
      >
        <SafeAreaView>
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <View 
                style={[
                  styles.progressFill, 
                  { width: `${(currentPage / totalPages) * 100}%` }
                ]} 
              />
            </View>
            <Text style={[styles.pageInfo, { color: currentTheme.secondary }]}>
              Page {currentPage} sur {totalPages}
            </Text>
          </View>
          
          <View style={styles.controlButtons}>
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
              disabled={currentPage === 1}
            >
              <Text style={[
                styles.controlButtonText, 
                { 
                  color: currentPage === 1 ? currentTheme.secondary : currentTheme.text 
                }
              ]}>
                Précédent
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.controlButton}>
              <BookOpen size={20} color={currentTheme.text} />
              <Text style={[styles.controlButtonText, { color: currentTheme.text }]}>
                Chapitres
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.controlButton}
              onPress={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
              disabled={currentPage === totalPages}
            >
              <Text style={[
                styles.controlButtonText, 
                { 
                  color: currentPage === totalPages ? currentTheme.secondary : currentTheme.text 
                }
              ]}>
                Suivant
              </Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Animated.View>

      {/* Settings Panel */}
      <Animated.View 
        style={[
          styles.settingsPanel,
          { 
            backgroundColor: currentTheme.background,
            transform: [{ translateY: settingsAnim }]
          }
        ]}
      >
        <SafeAreaView>
          <View style={styles.settingsHeader}>
            <Text style={[styles.settingsTitle, { color: currentTheme.text }]}>
              Paramètres de lecture
            </Text>
            <TouchableOpacity onPress={toggleSettings}>
              <Text style={styles.doneButton}>Terminé</Text>
            </TouchableOpacity>
          </View>
          
          {/* Font Size Control */}
          <View style={styles.settingSection}>
            <View style={styles.settingRow}>
              <Type size={20} color={currentTheme.text} />
              <Text style={[styles.settingLabel, { color: currentTheme.text }]}>
                Taille de police
              </Text>
            </View>
            <View style={styles.fontSizeControls}>
              <TouchableOpacity 
                style={styles.fontButton}
                onPress={() => updateFontSize(-2)}
              >
                <Text style={[styles.fontButtonText, { color: currentTheme.text }]}>A-</Text>
              </TouchableOpacity>
              <Text style={[styles.fontSizeDisplay, { color: currentTheme.text }]}>
                {preferences.fontSize}pt
              </Text>
              <TouchableOpacity 
                style={styles.fontButton}
                onPress={() => updateFontSize(2)}
              >
                <Text style={[styles.fontButtonText, { color: currentTheme.text }]}>A+</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Theme Selection */}
          <View style={styles.settingSection}>
            <Text style={[styles.settingLabel, { color: currentTheme.text }]}>
              Thème de lecture
            </Text>
            <View style={styles.themeButtons}>
              <TouchableOpacity 
                style={[
                  styles.themeButton,
                  { backgroundColor: themes.light.background },
                  preferences.theme === 'light' && styles.activeThemeButton
                ]}
                onPress={() => changeTheme('light')}
              >
                <Sun size={20} color={themes.light.text} />
                <Text style={[styles.themeButtonText, { color: themes.light.text }]}>
                  Clair
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.themeButton,
                  { backgroundColor: themes.sepia.background },
                  preferences.theme === 'sepia' && styles.activeThemeButton
                ]}
                onPress={() => changeTheme('sepia')}
              >
                <BookOpen size={20} color={themes.sepia.text} />
                <Text style={[styles.themeButtonText, { color: themes.sepia.text }]}>
                  Sépia
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[
                  styles.themeButton,
                  { backgroundColor: themes.dark.background },
                  preferences.theme === 'dark' && styles.activeThemeButton
                ]}
                onPress={() => changeTheme('dark')}
              >
                <Moon size={20} color={themes.dark.text} />
                <Text style={[styles.themeButtonText, { color: themes.dark.text }]}>
                  Sombre
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerButton: {
    padding: 8,
  },
  bookInfo: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 16,
  },
  bookTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  bookAuthor: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 2,
  },
  headerButtons: {
    flexDirection: 'row',
  },
  readingArea: {
    flex: 1,
  },
  contentScroll: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 20,
    paddingVertical: 60,
    paddingBottom: 120,
  },
  content: {
    textAlign: 'justify',
  },
  bottomControls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  progressContainer: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  progressBar: {
    height: 4,
    backgroundColor: '#E5E5EA',
    borderRadius: 2,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 2,
  },
  pageInfo: {
    fontSize: 12,
    textAlign: 'center',
  },
  controlButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  controlButton: {
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  controlButtonText: {
    fontSize: 14,
    fontWeight: '500',
    marginTop: 4,
  },
  settingsPanel: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  settingsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  doneButton: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  settingSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 12,
  },
  fontSizeControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fontButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 16,
  },
  fontButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  fontSizeDisplay: {
    fontSize: 16,
    fontWeight: '500',
  },
  themeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  themeButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    marginHorizontal: 4,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeThemeButton: {
    borderColor: '#007AFF',
  },
  themeButtonText: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
});