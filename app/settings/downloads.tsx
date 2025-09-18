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
import { ArrowLeft, Download, Trash2, Wifi, WifiOff, HardDrive, Settings } from 'lucide-react-native';

interface DownloadSettings {
  autoDownload: boolean;
  wifiOnly: boolean;
  downloadQuality: 'standard' | 'high';
  maxStorage: number;
  deleteAfterReading: boolean;
}

export default function Downloads() {
  const router = useRouter();
  const [settings, setSettings] = useState<DownloadSettings>({
    autoDownload: false,
    wifiOnly: true,
    downloadQuality: 'standard',
    maxStorage: 2, // GB
    deleteAfterReading: false,
  });

  const [storageUsed] = useState(1.2); // GB

  const updateSetting = (key: keyof DownloadSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const clearAllDownloads = () => {
    Alert.alert(
      'Supprimer tous les téléchargements',
      'Cette action supprimera tous les livres téléchargés. Vous pourrez les retélécharger depuis votre bibliothèque.',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Téléchargements supprimés', 'Tous les téléchargements ont été supprimés.');
          }
        }
      ]
    );
  };

  const storagePercentage = (storageUsed / settings.maxStorage) * 100;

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
        <Text style={styles.headerTitle}>Téléchargements</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Storage Usage */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <HardDrive size={20} color="#007AFF" />
            <Text style={styles.sectionTitle}>Stockage utilisé</Text>
          </View>
          
          <View style={styles.storageContainer}>
            <View style={styles.storageBar}>
              <View 
                style={[
                  styles.storageUsed, 
                  { 
                    width: `${Math.min(storagePercentage, 100)}%`,
                    backgroundColor: storagePercentage > 80 ? '#FF3B30' : '#007AFF'
                  }
                ]} 
              />
            </View>
            <View style={styles.storageInfo}>
              <Text style={styles.storageText}>
                {storageUsed.toFixed(1)} GB utilisés sur {settings.maxStorage} GB
              </Text>
              <Text style={styles.storagePercentage}>
                {storagePercentage.toFixed(0)}%
              </Text>
            </View>
          </View>

          <TouchableOpacity style={styles.clearButton} onPress={clearAllDownloads}>
            <Trash2 size={16} color="#FF3B30" />
            <Text style={styles.clearButtonText}>Supprimer tous les téléchargements</Text>
          </TouchableOpacity>
        </View>

        {/* Download Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Paramètres de téléchargement</Text>
          
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Download size={20} color="#007AFF" />
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Téléchargement automatique</Text>
                <Text style={styles.settingSubtitle}>
                  Télécharger automatiquement les nouveaux achats
                </Text>
              </View>
            </View>
            <Switch
              value={settings.autoDownload}
              onValueChange={(value) => updateSetting('autoDownload', value)}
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
                  Télécharger seulement en Wi-Fi pour économiser les données
                </Text>
              </View>
            </View>
            <Switch
              value={settings.wifiOnly}
              onValueChange={(value) => updateSetting('wifiOnly', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Settings size={20} color="#007AFF" />
              <View style={styles.settingText}>
                <Text style={styles.settingTitle}>Supprimer après lecture</Text>
                <Text style={styles.settingSubtitle}>
                  Supprimer automatiquement les livres terminés
                </Text>
              </View>
            </View>
            <Switch
              value={settings.deleteAfterReading}
              onValueChange={(value) => updateSetting('deleteAfterReading', value)}
              trackColor={{ false: '#E5E5EA', true: '#34C759' }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Quality Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Qualité de téléchargement</Text>
          
          <TouchableOpacity
            style={[
              styles.qualityOption,
              settings.downloadQuality === 'standard' && styles.selectedOption
            ]}
            onPress={() => updateSetting('downloadQuality', 'standard')}
          >
            <View style={styles.qualityInfo}>
              <Text style={styles.qualityTitle}>Standard</Text>
              <Text style={styles.qualitySubtitle}>
                Taille de fichier réduite, qualité correcte
              </Text>
            </View>
            <View style={[
              styles.radioButton,
              settings.downloadQuality === 'standard' && styles.selectedRadio
            ]} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.qualityOption,
              settings.downloadQuality === 'high' && styles.selectedOption
            ]}
            onPress={() => updateSetting('downloadQuality', 'high')}
          >
            <View style={styles.qualityInfo}>
              <Text style={styles.qualityTitle}>Haute qualité</Text>
              <Text style={styles.qualitySubtitle}>
                Meilleure qualité, fichiers plus volumineux
              </Text>
            </View>
            <View style={[
              styles.radioButton,
              settings.downloadQuality === 'high' && styles.selectedRadio
            ]} />
          </TouchableOpacity>
        </View>

        {/* Storage Limit */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Limite de stockage</Text>
          
          <View style={styles.storageOptions}>
            {[1, 2, 5, 10].map((gb) => (
              <TouchableOpacity
                key={gb}
                style={[
                  styles.storageOption,
                  settings.maxStorage === gb && styles.selectedStorageOption
                ]}
                onPress={() => updateSetting('maxStorage', gb)}
              >
                <Text style={[
                  styles.storageOptionText,
                  settings.maxStorage === gb && styles.selectedStorageText
                ]}>
                  {gb} GB
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          <Text style={styles.storageNote}>
            Les téléchargements s'arrêteront automatiquement une fois cette limite atteinte.
          </Text>
        </View>

        {/* Tips */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Conseils</Text>
          <View style={styles.tipsList}>
            <Text style={styles.tipItem}>
              • Activez le Wi-Fi uniquement pour économiser vos données mobiles
            </Text>
            <Text style={styles.tipItem}>
              • La qualité standard est recommandée pour la plupart des livres
            </Text>
            <Text style={styles.tipItem}>
              • Vous pouvez retélécharger vos livres à tout moment depuis votre bibliothèque
            </Text>
          </View>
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
    color: '#000000',
    marginLeft: 8,
  },
  
  // Storage
  storageContainer: {
    marginBottom: 20,
  },
  storageBar: {
    height: 8,
    backgroundColor: '#E5E5EA',
    borderRadius: 4,
    marginBottom: 12,
  },
  storageUsed: {
    height: '100%',
    borderRadius: 4,
  },
  storageInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storageText: {
    fontSize: 14,
    color: '#666666',
  },
  storagePercentage: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#FFEBEE',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#FF3B30',
    marginLeft: 6,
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
  
  // Quality options
  qualityOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedOption: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  qualityInfo: {
    flex: 1,
  },
  qualityTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 4,
  },
  qualitySubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#C7C7CC',
  },
  selectedRadio: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF',
  },
  
  // Storage options
  storageOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  storageOption: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  selectedStorageOption: {
    backgroundColor: '#007AFF',
  },
  storageOptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
  },
  selectedStorageText: {
    color: '#FFFFFF',
  },
  storageNote: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 16,
  },
  
  // Tips
  tipsSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: '#F8F9FA',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  tipsList: {
    gap: 8,
  },
  tipItem: {
    fontSize: 14,
    color: '#666666',
    lineHeight: 20,
  },
});