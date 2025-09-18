import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Image, Alert } from 'react-native';
import { Text, useTheme, Button, Avatar, Divider, Menu, ActivityIndicator } from 'react-native-paper';
import { MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../contexts/AuthContext';
import { useBook } from '../../contexts/BookContext';

const ProfileScreen = () => {
  const theme = useTheme();
  const navigation = useNavigation();
  const { user, logout, isAuthenticated } = useAuth();
  const { readingStats } = useBook();
  
  const [menuVisible, setMenuVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await logout();
      // Navigation is handled by the AuthProvider
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Erreur', 'Une erreur est survenue lors de la déconnexion');
    } finally {
      setIsLoading(false);
      setMenuVisible(false);
    }
  };

  const handleLogin = () => {
    navigation.navigate('Auth', { screen: 'Login' });
  };

  const handleRegister = () => {
    navigation.navigate('Auth', { screen: 'Register' });
  };

  const renderStatItem = (icon: string, label: string, value: string | number) => (
    <View style={styles.statItem}>
      <MaterialIcons 
        name={icon as any} 
        size={24} 
        color={theme.colors.primary} 
      />
      <View style={styles.statTextContainer}>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
      </View>
    </View>
  );

  const renderMenuItem = (
    icon: string,
    label: string,
    onPress: () => void,
    isLast = false
  ) => (
    <>
      <Button 
        mode="text" 
        onPress={onPress}
        style={styles.menuButton}
        contentStyle={styles.menuButtonContent}
        labelStyle={styles.menuButtonLabel}
        icon={({ color, size }) => (
          <MaterialCommunityIcons 
            name={icon as any} 
            size={size} 
            color={color} 
          />
        )}
      >
        {label}
      </Button>
      {!isLast && <Divider />}
    </>
  );

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, styles.centerContent, { backgroundColor: theme.colors.background }]}>
        <MaterialIcons 
          name="account-circle" 
          size={80} 
          color={theme.colors.primary} 
          style={styles.guestIcon}
        />
        <Text style={styles.guestTitle}>Connectez-vous</Text>
        <Text style={styles.guestSubtitle}>Connectez-vous pour accéder à votre profil et synchroniser vos lectures</Text>
        
        <Button 
          mode="contained" 
          onPress={handleLogin}
          style={styles.authButton}
          contentStyle={styles.authButtonContent}
        >
          Se connecter
        </Button>
        
        <Button 
          mode="outlined" 
          onPress={handleRegister}
          style={styles.authButton}
          contentStyle={styles.authButtonContent}
        >
          Créer un compte
        </Button>
      </View>
    );
  }

  return (
    <ScrollView 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {user?.avatar ? (
            <Image 
              source={{ uri: user.avatar }} 
              style={styles.avatarImage}
            />
          ) : (
            <Avatar.Text 
              size={80} 
              label={user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              style={styles.avatar}
              color="#fff"
            />
          )}
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <Button 
                mode="outlined" 
                onPress={() => setMenuVisible(true)}
                style={styles.editButton}
                icon="pencil"
              >
                Modifier
              </Button>
            }
          >
            <Menu.Item 
              onPress={() => {
                navigation.navigate('EditProfile');
                setMenuVisible(false);
              }} 
              title="Modifier le profil"
              leadingIcon="account-edit"
            />
            <Menu.Item 
              onPress={() => {
                navigation.navigate('ChangePassword');
                setMenuVisible(false);
              }} 
              title="Changer le mot de passe"
              leadingIcon="lock-reset"
            />
          </Menu>
        </View>
        
        <Text style={styles.userName}>{user?.name || 'Utilisateur'}</Text>
        {user?.email && <Text style={styles.userEmail}>{user.email}</Text>}
        
        <View style={styles.statsContainer}>
          {renderStatItem('menu-book', 'Livres', readingStats?.totalBooks || 0)}
          {renderStatItem('bookmark', 'En cours', readingStats?.readingNow || 0)}
          {renderStatItem('check-circle', 'Terminés', readingStats?.completedBooks || 0)}
        </View>
      </View>
      
      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Mon compte</Text>
        <View style={styles.menuCard}>
          {renderMenuItem('bookmark-multiple', 'Ma bibliothèque', () => navigation.navigate('Library'))}
          {renderMenuItem('history', 'Historique', () => navigation.navigate('ReadingHistory'))}
          {renderMenuItem('heart', 'Favoris', () => navigation.navigate('Favorites'))}
          {renderMenuItem('download', 'Téléchargements', () => navigation.navigate('Downloads'))}
          {renderMenuItem('credit-card', 'Paiements et abonnements', () => navigation.navigate('Payments'))}
        </View>
      </View>
      
      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Préférences</Text>
        <View style={styles.menuCard}>
          {renderMenuItem('theme-light-dark', 'Thème', () => navigation.navigate('ThemeSettings'))}
          {renderMenuItem('bell', 'Notifications', () => navigation.navigate('NotificationSettings'))}
          {renderMenuItem('eye', 'Préférences de lecture', () => navigation.navigate('ReadingPreferences'))}
          {renderMenuItem('download', 'Téléchargement automatique', () => navigation.navigate('AutoDownloadSettings'))}
        </View>
      </View>
      
      <View style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Aide et support</Text>
        <View style={styles.menuCard}>
          {renderMenuItem('help-circle', 'Centre d\'aide', () => navigation.navigate('HelpCenter'))}
          {renderMenuItem('email', 'Nous contacter', () => navigation.navigate('ContactUs'))}
          {renderMenuItem('information', 'À propos', () => navigation.navigate('About'))}
        </View>
      </View>
      
      <Button 
        mode="contained" 
        onPress={handleLogout}
        loading={isLoading}
        disabled={isLoading}
        style={styles.logoutButton}
        contentStyle={styles.logoutButtonContent}
        icon="logout"
      >
        {isLoading ? 'Déconnexion...' : 'Se déconnecter'}
      </Button>
      
      <Text style={styles.versionText}>Version 1.0.0</Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 24,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    padding: 24,
    paddingBottom: 16,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    backgroundColor: '#6200ee',
    marginBottom: 16,
  },
  avatarImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 16,
  },
  editButton: {
    borderRadius: 20,
    borderColor: '#6200ee',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 16,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  statTextContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  menuSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    paddingHorizontal: 24,
    marginBottom: 8,
  },
  menuCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginHorizontal: 16,
    elevation: 2,
    overflow: 'hidden',
  },
  menuButton: {
    justifyContent: 'flex-start',
    height: 56,
  },
  menuButtonContent: {
    justifyContent: 'flex-start',
    paddingLeft: 16,
  },
  menuButtonLabel: {
    fontSize: 16,
    marginLeft: 16,
  },
  logoutButton: {
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  logoutButtonContent: {
    height: 48,
  },
  versionText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 24,
    fontSize: 12,
  },
  guestIcon: {
    opacity: 0.8,
    marginBottom: 16,
  },
  guestTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  guestSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  authButton: {
    width: '100%',
    marginBottom: 12,
    borderRadius: 8,
  },
  authButtonContent: {
    height: 48,
  },
});

export default ProfileScreen;
