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
import { ArrowLeft, RefreshCw, Globe, Smartphone, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Clock, Wifi } from 'lucide-react-native';

interface SyncSettings {
  autoSync: boolean;
  syncOnWifiOnly: boolean;
  syncReadingProgress: boolean;
  syncBookmarks: boolean;
  syncHighlights: boolean;
  syncNotes: boolean;
}

export default function Sync() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [lastSync, setLastSync] = useState(new Date('2024-01-20T14:30:00'));
  const [settings, setSettings] = useState<SyncSettings>({
    autoSync: true,
    syncOnWifiOnly: true,
    syncReadingProgress: true,
    syncBookmarks: true,
    syncHighlights: true,
    syncNotes: true,
  });

  const updateSetting = (key: keyof SyncSettings, value: boolean) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleManualSync = async () => {
    setIsLoading(true);
    
    // Simulate sync process
    setTimeout(() => {
      setIsLoading(false);
      setLastSync(new Date());
      Alert.alert('Synchronisation terminée', 'Vos données ont été synchronisées avec succès !');
    }, 2000);
  };

  const handleResetSync = () => {
    Alert.alert(
      'Réinitialiser la synchronisation',
      'Cette action supprimera toutes les données synchronisées et recommencera la synchronisation depuis le début. Continuer ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Réinitialiser', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Synchronisation réinitialisée', 'La synchronisation a été réinitialisée.');
          }
        }
      ]
    );
  };

  const formatLastSync = (date: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'À l\'instant';
    if (diffInMinutes < 60) return `Il y a ${diffInMinutes} min`;
    if (diffInMinutes < 1440) return `Il y a ${Math.floor(diffInMinutes / 60)}h`;
    return date.toLocaleDateString('fr-FR');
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
        <Text style={styles.headerTitle}>Synchronisation</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Sync Status */}
        <View style={styles.statusSection}>
          <View style={styles.statusHeader}>
            <Globe size={24} color="#007AFF" />
            <Text style={styles.statusTitle}>État de la synchronisation</Text>
          </View>
          
          <View style={styles.statusCard}>
            <View style={styles.statusInfo}>
              <View style={styles.statusIndicator}>
                <CheckCircle size={20} color="#32D74B" />
                <Text style={styles.statusText}>Synchronisé</Text>
              </View>
              <View style={styles.lastSyncInfo}>
                <Clock size={16} color="#8E8E93" />
                <Text style={styles.lastSyncText}>
                  Dernière sync: {formatLastSync(lastSync)}
                </Text>
              </View>
            </View>
            
            <TouchableOpacity 
              style={[styles.syncButton, isLoading && styles.syncButtonLoading]}
              onPress={handleManualSync}
              disabled={isLoading}
            >
              <RefreshCw 
                size={16} 
                color="#FFFFFF" 
                style={[styles.syncIcon, isLoading && styles.spinning]} 
              />
              <Text style={styles.syncButtonText}>
                {isLoading ? 'Synchronisation...' : 'Synchroniser'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Sync Settings */}
        <View style={styles.settingsSection}>
          <Text style={styles.sectionTitle}>Paramètres de synchronisation</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <RefreshCw size={20} color="#007AFF" />
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Synchronisation automatique</Text>
                <Text style={styles.settingSubtitle}>
                  Synchroniser automatiquement vos données
                </Text>
              </View>
            </View>
            <Switch
              value={settings.autoSync}
              onValueChange={(value) => updateSetting('autoSync', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Wifi size={20} color="#007AFF" />
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Wi-Fi uniquement</Text>
                <Text style={styles.settingSubtitle}>
                  Synchroniser seulement en Wi-Fi
                </Text>
              </View>
            </View>
            <Switch
              value={settings.syncOnWifiOnly}
              onValueChange={(value) => updateSetting('syncOnWifiOnly', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Data Types */}
        <View style={styles.dataSection}>
          <Text style={styles.sectionTitle}>Données à synchroniser</Text>
          
          <View style={styles.dataItem}>
            <View style={styles.dataInfo}>
              <Text style={styles.dataTitle}>Progression de lecture</Text>
              <Text style={styles.dataSubtitle}>Position dans les livres</Text>
            </View>
            <Switch
              value={settings.syncReadingProgress}
              onValueChange={(value) => updateSetting('syncReadingProgress', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.dataItem}>
            <View style={styles.dataInfo}>
              <Text style={styles.dataTitle}>Signets</Text>
              <Text style={styles.dataSubtitle}>Pages marquées</Text>
            </View>
            <Switch
              value={settings.syncBookmarks}
              onValueChange={(value) => updateSetting('syncBookmarks', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.dataItem}>
            <View style={styles.dataInfo}>
              <Text style={styles.dataTitle}>Surlignages</Text>
              <Text style={styles.dataSubtitle}>Textes surlignés</Text>
            </View>
            <Switch
              value={settings.syncHighlights}
              onValueChange={(value) => updateSetting('syncHighlights', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.dataItem}>
            <View style={styles.dataInfo}>
              <Text style={styles.dataTitle}>Notes</Text>
              <Text style={styles.dataSubtitle}>Notes personnelles</Text>
            </View>
            <Switch
              value={settings.syncNotes}
              onValueChange={(value) => updateSetting('syncNotes', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Devices */}
        <View style={styles.devicesSection}>
          <Text style={styles.sectionTitle}>Appareils synchronisés</Text>
          
          <View style={styles.deviceItem}>
            <Smartphone size={20} color="#007AFF" />
            <View style={styles.deviceInfo}>
              <Text style={styles.deviceName}>iPhone de Marie</Text>
              <Text style={styles.deviceStatus}>Cet appareil • Actif</Text>
            </View>
            <CheckCircle size={16} color="#32D74B" />
          </View>

          <View style={styles.deviceItem}>
            <Globe size={20} color="#007AFF" />
            <View style={styles.deviceInfo}>
              <Text style={styles.deviceName}>Sombabuku Web</Text>
              <Text style={styles.deviceStatus}>Dernière sync: {formatLastSync(lastSync)}</Text>
            </View>
            <CheckCircle size={16} color="#32D74B" />
          </View>
        </View>

        {/* Advanced Options */}
        <View style={styles.advancedSection}>
          <Text style={styles.sectionTitle}>Options avancées</Text>
          
          <TouchableOpacity style={styles.advancedButton} onPress={handleResetSync}>
            <AlertCircle size={20} color="#FF9500" />
            <View style={styles.advancedInfo}>
              <Text style={styles.advancedTitle}>Réinitialiser la synchronisation</Text>
              <Text style={styles.advancedSubtitle}>
                Supprime toutes les données synchronisées
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Info */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>ℹ️ À propos de la synchronisation</Text>
          <Text style={styles.infoText}>
            La synchronisation permet de garder vos données à jour entre l'application mobile Tanga Buku et le site web Sombabuku. Vos données sont chiffrées et sécurisées.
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
  
  // Status section
  statusSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  statusCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
  },
  statusInfo: {
    marginBottom: 16,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#32D74B',
    marginLeft: 8,
  },
  lastSyncInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  lastSyncText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 6,
  },
  syncButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingVertical: 12,
  },
  syncButtonLoading: {
    opacity: 0.7,
  },
  syncIcon: {
    marginRight: 8,
  },
  spinning: {
    // Add rotation animation here if needed
  },
  syncButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  
  // Settings section
  settingsSection: {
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
  
  // Data section
  dataSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  dataItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  dataInfo: {
    flex: 1,
  },
  dataTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  dataSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  
  // Devices section
  devicesSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  deviceInfo: {
    flex: 1,
    marginLeft: 12,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  deviceStatus: {
    fontSize: 14,
    color: '#8E8E93',
  },
  
  // Advanced section
  advancedSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  advancedButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
  },
  advancedInfo: {
    marginLeft: 12,
    flex: 1,
  },
  advancedTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF9500',
    marginBottom: 2,
  },
  advancedSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  
  // Info section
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