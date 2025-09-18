import React, { useState } from 'react';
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
  Star
} from 'lucide-react-native';

interface UserStats {
  booksRead: number;
  booksOwned: number;
  readingStreak: number;
  favoriteGenre: string;
  totalReadingTime: string;
  averageRating: number;
}

export default function Account() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [autoDownload, setAutoDownload] = useState(false);
  const router = useRouter();

  const userStats: UserStats = {
    booksRead: 24,
    booksOwned: 47,
    readingStreak: 12,
    favoriteGenre: 'Science-Fiction',
    totalReadingTime: '127h 45m',
    averageRating: 4.2,
  };

  const settingsItems = [
    {
      icon: Settings,
      title: 'Préférences de lecture',
      subtitle: 'Police, taille, thème de lecture',
      onPress: () => {},
    },
    {
      icon: Download,
      title: 'Téléchargements',
      subtitle: 'Gérer les livres hors ligne',
      onPress: () => {},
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
      icon: CreditCard,
      title: 'Abonnement et facturation',
      subtitle: 'Gérer votre abonnement Sombabuku',
      onPress: () => {},
    },
    {
      icon: Globe,
      title: 'Synchronisation Sombabuku',
      subtitle: 'Synchroniser avec l\'application web',
      onPress: () => {},
    },
    {
      icon: Shield,
      title: 'Confidentialité et sécurité',
      subtitle: 'Données personnelles et sécurité',
      onPress: () => {},
    },
    {
      icon: HelpCircle,
      title: 'Aide et support',
      subtitle: 'FAQ, contact et assistance',
      onPress: () => {},
    },
  ];

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Êtes-vous sûr de vouloir vous déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Déconnecter', 
          style: 'destructive',
          onPress: () => router.replace('/auth/login')
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Compte</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* User Profile */}
        <View style={styles.userSection}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=200' }}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.editAvatarButton}>
              <Settings size={16} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
          <Text style={styles.userName}>Marie Dubois</Text>
          <Text style={styles.userEmail}>marie.dubois@email.com</Text>
          <Text style={styles.memberSince}>Membre Sombabuku depuis janvier 2023</Text>
          
          <TouchableOpacity style={styles.editProfileButton}>
            <Text style={styles.editProfileText}>Modifier le profil</Text>
          </TouchableOpacity>
        </View>

        {/* Reading Statistics */}
        <View style={styles.statsSection}>
          <Text style={styles.sectionTitle}>Statistiques de lecture</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <BookOpen size={24} color="#007AFF" />
              <Text style={styles.statNumber}>{userStats.booksRead}</Text>
              <Text style={styles.statLabel}>Livres terminés</Text>
            </View>
            <View style={styles.statCard}>
              <Heart size={24} color="#FF3B30" />
              <Text style={styles.statNumber}>{userStats.booksOwned}</Text>
              <Text style={styles.statLabel}>Dans ma bibliothèque</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={styles.statNumber}>{userStats.readingStreak}</Text>
              <Text style={styles.statLabel}>Jours consécutifs</Text>
            </View>
          </View>
          
          <View style={styles.additionalStats}>
            <View style={styles.additionalStatItem}>
              <Text style={styles.additionalStatLabel}>Temps total de lecture</Text>
              <Text style={styles.additionalStatValue}>{userStats.totalReadingTime}</Text>
            </View>
            <View style={styles.additionalStatItem}>
              <Text style={styles.additionalStatLabel}>Genre préféré</Text>
              <Text style={styles.additionalStatValue}>{userStats.favoriteGenre}</Text>
            </View>
            <View style={styles.additionalStatItem}>
              <Text style={styles.additionalStatLabel}>Note moyenne donnée</Text>
              <View style={styles.ratingContainer}>
                <Star size={16} color="#FFD700" fill="#FFD700" />
                <Text style={styles.additionalStatValue}>{userStats.averageRating}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Reading Preferences */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Préférences de lecture</Text>
          {settingsItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.settingItem}
              onPress={item.onPress}
              disabled={item.hasSwitch}
            >
              <View style={styles.settingIconContainer}>
                <item.icon size={20} color="#007AFF" />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{item.title}</Text>
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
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
        <View style={styles.darkModeSection}>
          <View style={styles.settingItem}>
            <View style={styles.settingIconContainer}>
              <Moon size={20} color="#007AFF" />
            </View>
            <View style={styles.settingContent}>
              <Text style={styles.settingTitle}>Mode sombre</Text>
              <Text style={styles.settingSubtitle}>Thème adapté pour la lecture nocturne</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={setIsDarkMode}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Account Management */}
        <View style={styles.accountSection}>
          <Text style={styles.sectionTitle}>Gestion du compte</Text>
          {accountItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.settingItem}
              onPress={item.onPress}
            >
              <View style={styles.settingIconContainer}>
                <item.icon size={20} color="#007AFF" />
              </View>
              <View style={styles.settingContent}>
                <Text style={styles.settingTitle}>{item.title}</Text>
                <Text style={styles.settingSubtitle}>{item.subtitle}</Text>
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
        <View style={styles.footer}>
          <Text style={styles.footerText}>Tanga Buku v1.0.0</Text>
          <Text style={styles.footerText}>© 2024 Sombabuku - Tous droits réservés</Text>
          <TouchableOpacity style={styles.webAppLink}>
            <Globe size={16} color="#007AFF" />
            <Text style={styles.webAppLinkText}>Accéder à Sombabuku Web</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 34,
    fontWeight: 'bold',
    color: '#000000',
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
    borderBottomColor: '#E5E5EA',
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
    color: '#000000',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 4,
  },
  memberSince: {
    fontSize: 14,
    color: '#8E8E93',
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
    borderBottomColor: '#E5E5EA',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
  },
  streakEmoji: {
    fontSize: 24,
  },
  additionalStats: {
    backgroundColor: '#F8F9FA',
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
    color: '#8E8E93',
  },
  additionalStatValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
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
    borderBottomColor: '#E5E5EA',
  },
  darkModeSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  accountSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  settingIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F2F2F7',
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
    color: '#000000',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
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
    borderTopColor: '#E5E5EA',
  },
  footerText: {
    fontSize: 12,
    color: '#8E8E93',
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