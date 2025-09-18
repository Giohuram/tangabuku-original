import React, { useState, useContext, createContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  StatusBar,
  Switch,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { 
  User, 
  Settings, 
  BookOpen, 
  Download, 
  Heart, 
  Moon, 
  Bell, 
  Shield, 
  CircleHelp as HelpCircle, 
  LogOut, 
  ChevronRight,
  Smartphone,
  Globe,
  CreditCard,
  Star,
  Target,
  Sun
} from 'lucide-react-native';
import { useAuth } from '../../contexts/AuthContext';
import { User as UserType } from '../../types';

// Theme Context
const ThemeContext = createContext({
  isDarkMode: false,
  toggleTheme: () => {},
});

export const useTheme = () => useContext(ThemeContext);

interface UserStats {
  booksRead: number;
  booksOwned: number;
  readingStreak: number;
  favoriteGenre: string;
  totalReadingTime: string;
  averageRating: number;
}

export default function Profile() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [autoDownload, setAutoDownload] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userStats, setUserStats] = useState<UserStats | null>(null);
  const router = useRouter();
  const { user, logout, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/auth/login');
      return;
    }
    
    // In a real app, you would fetch user stats from your backend
    const fetchUserStats = async () => {
      try {
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const stats: UserStats = {
          booksRead: user?.booksRead || 0,
          booksOwned: user?.booksOwned || 0,
          readingStreak: user?.readingStreak || 0,
          favoriteGenre: user?.favoriteGenre || 'Non spécifié',
          totalReadingTime: user?.totalReadingTime || '0h 0m',
          averageRating: user?.averageRating || 0,
        };
        
        setUserStats(stats);
      } catch (error) {
        console.error('Error fetching user stats:', error);
        Alert.alert('Erreur', 'Impossible de charger les statistiques utilisateur');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchUserStats();
  }, [isAuthenticated, router, user]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
  };

  const theme = {
    backgroundColor: isDarkMode ? '#1C1C1E' : '#FFFFFF',
    textColor: isDarkMode ? '#FFFFFF' : '#000000',
    secondaryTextColor: isDarkMode ? '#8E8E93' : '#8E8E93',
    cardBackgroundColor: isDarkMode ? '#2C2C2E' : '#F8F9FA',
    borderColor: isDarkMode ? '#3A3A3C' : '#E5E5EA',
  };

  const settingsItems = [
    {
      icon: Settings,
      title: 'Préférences de lecture',
      subtitle: 'Police, taille, thème de lecture',
      onPress: () => router.push('/settings/reading-preferences'),
    },
    {
      icon: Download,
      title: 'Téléchargements',
      subtitle: 'Gérer les livres hors ligne',
      onPress: () => router.push('/settings/downloads'),
    },
    {
      icon: Bell,
      title: 'Notifications',
      subtitle: 'Rappels et nouveautés',
      hasSwitch: true,
      switchValue: notifications,
      onSwitchChange: setNotifications,
    },
    {
      icon: Smartphone,
      title: 'Téléchargement automatique',
      subtitle: 'Télécharger les nouveaux achats',
      hasSwitch: true,
      switchValue: autoDownload,
      onSwitchChange: setAutoDownload,
    },
  ];

  const accountItems = [
    {
      icon: Target,
      title: 'Plan de lecture',
      subtitle: 'Objectifs et statistiques de lecture',
      onPress: () => router.push('/reading-plan'),
    },
    {
      icon: CreditCard,
      title: 'Abonnement et facturation',
      subtitle: 'Gérer votre abonnement Sombabuku',
      onPress: () => router.push('/settings/subscription'),
    },
    {
      icon: Globe,
      title: 'Synchronisation Sombabuku',
      subtitle: 'Synchroniser avec l\'application web',
      onPress: () => router.push('/settings/sync'),
    },
    {
      icon: Shield,
      title: 'Confidentialité et sécurité',
      subtitle: 'Données personnelles et sécurité',
      onPress: () => router.push('/settings/privacy'),
    },
    {
      icon: HelpCircle,
      title: 'Aide et support',
      subtitle: 'FAQ, contact et assistance',
      onPress: () => router.push('/settings/help'),
    },
  ];

  const handleLogout = async () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Déconnecter', 
          style: 'destructive',
          onPress: async () => {
            try {
              await logout();
              // The AuthContext will handle the navigation to login screen
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Erreur', 'Une erreur est survenue lors de la déconnexion');
            }
          },
        },
      ]
    );
  };

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <SafeAreaView style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <StatusBar 
          barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
          backgroundColor={theme.backgroundColor} 
        />
        
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: theme.borderColor }]}>
          <Text style={[styles.headerTitle, { color: theme.textColor }]}>Profil</Text>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* User Profile */}
          <View style={[styles.userSection, { borderBottomColor: theme.borderColor }]}>
            <View style={styles.avatarContainer}>
              <Image
                source={{ uri: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200' }}
                style={styles.avatar}
              />
              <TouchableOpacity style={styles.editAvatarButton}>
                <Settings size={16} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
            <Text style={[styles.userName, { color: theme.textColor }]}>Marie Dubois</Text>
            <Text style={[styles.userEmail, { color: theme.secondaryTextColor }]}>marie.dubois@email.com</Text>
            <Text style={[styles.memberSince, { color: theme.secondaryTextColor }]}>Membre Sombabuku depuis janvier 2023</Text>
            
            <TouchableOpacity style={styles.editProfileButton}>
              <Text style={styles.editProfileText}>Modifier le profil</Text>
            </TouchableOpacity>
          </View>

          {/* Reading Statistics */}
          <View style={[styles.statsSection, { borderBottomColor: theme.borderColor }]}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Statistiques de lecture</Text>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: theme.cardBackgroundColor }]}>
                <BookOpen size={24} color="#007AFF" />
                <Text style={[styles.statNumber, { color: theme.textColor }]}>{userStats.booksRead}</Text>
                <Text style={[styles.statLabel, { color: theme.secondaryTextColor }]}>Livres terminés</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: theme.cardBackgroundColor }]}>
                <Heart size={24} color="#FF3B30" />
                <Text style={[styles.statNumber, { color: theme.textColor }]}>{userStats.booksOwned}</Text>
                <Text style={[styles.statLabel, { color: theme.secondaryTextColor }]}>Dans ma bibliothèque</Text>
              </View>
              <View style={[styles.statCard, { backgroundColor: theme.cardBackgroundColor }]}>
                <Text style={styles.streakEmoji}>🔥</Text>
                <Text style={[styles.statNumber, { color: theme.textColor }]}>{userStats.readingStreak}</Text>
                <Text style={[styles.statLabel, { color: theme.secondaryTextColor }]}>Jours consécutifs</Text>
              </View>
            </View>
            
            <View style={[styles.additionalStats, { backgroundColor: theme.cardBackgroundColor }]}>
              <View style={styles.additionalStatItem}>
                <Text style={[styles.additionalStatLabel, { color: theme.secondaryTextColor }]}>Temps total de lecture</Text>
                <Text style={[styles.additionalStatValue, { color: theme.textColor }]}>{userStats.totalReadingTime}</Text>
              </View>
              <View style={styles.additionalStatItem}>
                <Text style={[styles.additionalStatLabel, { color: theme.secondaryTextColor }]}>Genre préféré</Text>
                <Text style={[styles.additionalStatValue, { color: theme.textColor }]}>{userStats.favoriteGenre}</Text>
              </View>
              <View style={styles.additionalStatItem}>
                <Text style={[styles.additionalStatLabel, { color: theme.secondaryTextColor }]}>Note moyenne donnée</Text>
                <View style={styles.ratingContainer}>
                  <Star size={16} color="#FFD700" fill="#FFD700" />
                  <Text style={[styles.additionalStatValue, { color: theme.textColor }]}>{userStats.averageRating}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Reading Preferences */}
          <View style={[styles.settingsSection, { borderBottomColor: theme.borderColor }]}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Préférences de lecture</Text>
            {settingsItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.settingItem, { borderBottomColor: theme.borderColor }]}
                onPress={item.onPress}
                disabled={item.hasSwitch}
              >
                <View style={[styles.settingIconContainer, { backgroundColor: theme.cardBackgroundColor }]}>
                  <item.icon size={20} color="#007AFF" />
                </View>
                <View style={styles.settingContent}>
                  <Text style={[styles.settingTitle, { color: theme.textColor }]}>{item.title}</Text>
                  <Text style={[styles.settingSubtitle, { color: theme.secondaryTextColor }]}>{item.subtitle}</Text>
                </View>
                {item.hasSwitch ? (
                  <Switch
                    value={item.switchValue}
                    onValueChange={item.onSwitchChange}
                    trackColor={{ false: '#E5E5EA', true: '#34C759' }}
                    thumbColor="#FFFFFF"
                  />
                ) : (
                  <ChevronRight size={20} color="#C7C7CC" />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Dark Mode */}
          <View style={[styles.darkModeSection, { borderBottomColor: theme.borderColor }]}>
            <View style={[styles.settingItem, { borderBottomColor: 'transparent' }]}>
              <View style={[styles.settingIconContainer, { backgroundColor: theme.cardBackgroundColor }]}>
                {isDarkMode ? (
                  <Moon size={20} color="#007AFF" />
                ) : (
                  <Sun size={20} color="#007AFF" />
                )}
              </View>
              <View style={styles.settingContent}>
                <Text style={[styles.settingTitle, { color: theme.textColor }]}>Mode sombre</Text>
                <Text style={[styles.settingSubtitle, { color: theme.secondaryTextColor }]}>Thème adapté pour la lecture nocturne</Text>
              </View>
              <Switch
                value={isDarkMode}
                onValueChange={toggleTheme}
                trackColor={{ false: '#E5E5EA', true: '#34C759' }}
                thumbColor="#FFFFFF"
              />
            </View>
          </View>

          {/* Account Management */}
          <View style={[styles.accountSection, { borderBottomColor: theme.borderColor }]}>
            <Text style={[styles.sectionTitle, { color: theme.textColor }]}>Gestion du compte</Text>
            {accountItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.settingItem, { borderBottomColor: theme.borderColor }]}
                onPress={item.onPress}
              >
                <View style={[styles.settingIconContainer, { backgroundColor: theme.cardBackgroundColor }]}>
                  <item.icon size={20} color="#007AFF" />
                </View>
                <View style={styles.settingContent}>
                  <Text style={[styles.settingTitle, { color: theme.textColor }]}>{item.title}</Text>
                  <Text style={[styles.settingSubtitle, { color: theme.secondaryTextColor }]}>{item.subtitle}</Text>
                </View>
                <ChevronRight size={20} color="#C7C7CC" />
              </TouchableOpacity>
            ))}
          </View>

          {/* Logout */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <LogOut size={20} color="#FF3B30" />
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: theme.borderColor }]}>
            <Text style={[styles.footerText, { color: theme.secondaryTextColor }]}>Tanga Buku v1.0.0</Text>
            <Text style={[styles.footerText, { color: theme.secondaryTextColor }]}>© 2024 Sombabuku - Tous droits réservés</Text>
            <TouchableOpacity style={styles.webAppLink}>
              <Globe size={16} color="#007AFF" />
              <Text style={styles.webAppLinkText}>Accéder à Sombabuku Web</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    </ThemeContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  
  // User section
  userSection: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
    borderBottomWidth: 0.5,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#007AFF',
    borderRadius: 16,
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    marginBottom: 4,
  },
  memberSince: {
    fontSize: 14,
    marginBottom: 16,
  },
  editProfileButton: {
    backgroundColor: '#F2F2F7',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  editProfileText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007AFF',
  },
  
  // Stats section
  statsSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    textAlign: 'center',
  },
  streakEmoji: {
    fontSize: 24,
  },
  additionalStats: {
    borderRadius: 12,
    padding: 16,
  },
  additionalStatItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  additionalStatLabel: {
    fontSize: 14,
  },
  additionalStatValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  
  // Settings sections
  settingsSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
  },
  darkModeSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
  },
  accountSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
  },
  settingIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
  },
  
  // Logout
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginVertical: 24,
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FFEBEE',
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FF3B30',
    marginLeft: 8,
  },
  
  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderTopWidth: 0.5,
  },
  footerText: {
    fontSize: 12,
    marginBottom: 4,
    textAlign: 'center',
  },
  webAppLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
  },
  webAppLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#007AFF',
    marginLeft: 6,
  },
});