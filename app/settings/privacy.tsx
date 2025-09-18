import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Shield, Eye, Lock, Trash2, Download, Globe, ChevronRight } from 'lucide-react-native';

interface PrivacySettings {
  shareReadingActivity: boolean;
  allowRecommendations: boolean;
  collectAnalytics: boolean;
  shareWithPublishers: boolean;
  locationTracking: boolean;
}

export default function Privacy() {
  const router = useRouter();
  const [settings, setSettings] = useState<PrivacySettings>({
    shareReadingActivity: true,
    allowRecommendations: true,
    collectAnalytics: false,
    shareWithPublishers: false,
    locationTracking: false,
  });

  const updateSetting = (key: keyof PrivacySettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer le compte',
      'Cette action est irréversible. Toutes vos données seront définitivement supprimées.',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Compte supprimé', 'Votre compte a été supprimé avec succès.');
          }
        }
      ]
    );
  };

  const handleExportData = () => {
    Alert.alert(
      'Exporter mes données',
      'Un fichier contenant toutes vos données sera envoyé à votre adresse email dans les 24 heures.',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Exporter', 
          onPress: () => {
            Alert.alert('Export demandé', 'Vous recevrez un email avec vos données sous 24h.');
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#000000" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Confidentialité et sécurité</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Privacy Overview */}
        <View style={styles.overviewSection}>
          <View style={styles.overviewHeader}>
            <Shield size={24} color="#32D74B" />
            <Text style={styles.overviewTitle}>Votre confidentialité</Text>
          </View>
          <Text style={styles.overviewText}>
            Nous respectons votre vie privée. Vous contrôlez quelles données sont partagées et comment elles sont utilisées.
          </Text>
        </View>

        {/* Data Sharing */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Partage des données</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Eye size={20} color="#007AFF" />
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Activité de lecture</Text>
                <Text style={styles.settingSubtitle}>
                  Partager vos livres lus avec d'autres utilisateurs
                </Text>
              </View>
            </View>
            <Switch
              value={settings.shareReadingActivity}
              onValueChange={(value) => updateSetting('shareReadingActivity', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Globe size={20} color="#007AFF" />
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Recommandations personnalisées</Text>
                <Text style={styles.settingSubtitle}>
                  Utiliser vos données pour améliorer les recommandations
                </Text>
              </View>
            </View>
            <Switch
              value={settings.allowRecommendations}
              onValueChange={(value) => updateSetting('allowRecommendations', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Analytics */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Analyse et amélioration</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Données d'utilisation</Text>
                <Text style={styles.settingSubtitle}>
                  Collecter des données anonymes pour améliorer l'app
                </Text>
              </View>
            </View>
            <Switch
              value={settings.collectAnalytics}
              onValueChange={(value) => updateSetting('collectAnalytics', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Partage avec les éditeurs</Text>
                <Text style={styles.settingSubtitle}>
                  Partager des statistiques anonymes avec les éditeurs
                </Text>
              </View>
            </View>
            <Switch
              value={settings.shareWithPublishers}
              onValueChange={(value) => updateSetting('shareWithPublishers', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Localisation</Text>
                <Text style={styles.settingSubtitle}>
                  Utiliser votre position pour des recommandations locales
                </Text>
              </View>
            </View>
            <Switch
              value={settings.locationTracking}
              onValueChange={(value) => updateSetting('locationTracking', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Data Management */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Gestion des données</Text>
          
          <TouchableOpacity style={styles.actionItem} onPress={handleExportData}>
            <Download size={20} color="#007AFF" />
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Exporter mes données</Text>
              <Text style={styles.actionSubtitle}>
                Télécharger une copie de toutes vos données
              </Text>
            </View>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionItem}>
            <Lock size={20} color="#007AFF" />
            <View style={styles.actionText}>
              <Text style={styles.actionTitle}>Changer le mot de passe</Text>
              <Text style={styles.actionSubtitle}>
                Modifier votre mot de passe de connexion
              </Text>
            </View>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informations légales</Text>
          
          <TouchableOpacity style={styles.legalItem}>
            <Text style={styles.legalTitle}>Politique de confidentialité</Text>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.legalItem}>
            <Text style={styles.legalTitle}>Conditions d'utilisation</Text>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.legalItem}>
            <Text style={styles.legalTitle}>Politique des cookies</Text>
            <ChevronRight size={20} color="#C7C7CC" />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.dangerSection}>
          <Text style={styles.dangerTitle}>Zone de danger</Text>
          
          <TouchableOpacity style={styles.dangerButton} onPress={handleDeleteAccount}>
            <Trash2 size={20} color="#FF3B30" />
            <View style={styles.dangerText}>
              <Text style={styles.dangerButtonTitle}>Supprimer mon compte</Text>
              <Text style={styles.dangerButtonSubtitle}>
                Cette action est irréversible
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>🔒 Sécurité de vos données</Text>
          <Text style={styles.infoText}>
            Toutes vos données sont chiffrées et stockées de manière sécurisée. Nous ne vendons jamais vos informations personnelles à des tiers.
          </Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
  },
  
  // Overview
  overviewSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#F0FFF0',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  overviewTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  overviewText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
  
  // Sections
  section: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  
  // Settings
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 12,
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
  
  // Actions
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  actionText: {
    flex: 1,
    marginLeft: 12,
  },
  actionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  actionSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  
  // Legal
  legalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  legalTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#007AFF',
  },
  
  // Danger zone
  dangerSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#FFF5F5',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FF3B30',
    marginBottom: 16,
  },
  dangerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFEBEE',
  },
  dangerText: {
    marginLeft: 12,
    flex: 1,
  },
  dangerButtonTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF3B30',
    marginBottom: 2,
  },
  dangerButtonSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  
  // Info
  infoSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#F8F9FA',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});