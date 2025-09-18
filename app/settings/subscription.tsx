import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  StatusBar,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Crown, CreditCard, Calendar, CircleCheck as CheckCircle, CircleAlert as AlertCircle } from 'lucide-react-native';

interface Subscription {
  plan: 'free' | 'premium' | 'family';
  status: 'active' | 'cancelled' | 'expired';
  nextBilling: string;
  price: string;
}

const plans = [
  {
    id: 'free',
    name: 'Gratuit',
    price: '0 €',
    period: '',
    features: [
      'Accès à la bibliothèque de base',
      '3 téléchargements par mois',
      'Lecture en ligne uniquement',
    ],
    limitations: [
      'Publicités entre les chapitres',
      'Pas d\'accès aux nouveautés',
    ]
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '9,99 €',
    period: '/mois',
    features: [
      'Accès illimité à toute la bibliothèque',
      'Téléchargements illimités',
      'Lecture hors ligne',
      'Livres audio inclus',
      'Pas de publicité',
      'Accès prioritaire aux nouveautés',
    ],
    popular: true,
  },
  {
    id: 'family',
    name: 'Famille',
    price: '14,99 €',
    period: '/mois',
    features: [
      'Tous les avantages Premium',
      'Jusqu\'à 6 comptes familiaux',
      'Contrôle parental',
      'Bibliothèques séparées',
    ],
  },
];

export default function Subscription() {
  const router = useRouter();
  const [currentSubscription] = useState<Subscription>({
    plan: 'premium',
    status: 'active',
    nextBilling: '2024-02-15',
    price: '9,99 €',
  });

  const handleUpgrade = (planId: string) => {
    Alert.alert(
      'Changer d\'abonnement',
      `Voulez-vous passer au plan ${plans.find(p => p.id === planId)?.name} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Confirmer', 
          onPress: () => {
            Alert.alert('Abonnement modifié', 'Votre abonnement a été mis à jour avec succès !');
          }
        }
      ]
    );
  };

  const handleCancelSubscription = () => {
    Alert.alert(
      'Annuler l\'abonnement',
      'Êtes-vous sûr de vouloir annuler votre abonnement ? Vous garderez l\'accès jusqu\'à la fin de la période de facturation.',
      [
        { text: 'Garder l\'abonnement', style: 'cancel' },
        { 
          text: 'Annuler l\'abonnement', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Abonnement annulé', 'Votre abonnement sera annulé à la fin de la période de facturation.');
          }
        }
      ]
    );
  };

  const currentPlan = plans.find(p => p.id === currentSubscription.plan);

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
        <Text style={styles.headerTitle}>Abonnement</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Current Subscription */}
        <View style={styles.currentSection}>
          <View style={styles.currentHeader}>
            <Crown size={24} color="#FFD700" />
            <Text style={styles.currentTitle}>Abonnement actuel</Text>
          </View>
          
          <View style={styles.currentCard}>
            <View style={styles.currentInfo}>
              <Text style={styles.currentPlan}>{currentPlan?.name}</Text>
              <Text style={styles.currentPrice}>{currentSubscription.price}/mois</Text>
            </View>
            
            <View style={styles.statusContainer}>
              <View style={[
                styles.statusBadge,
                { backgroundColor: currentSubscription.status === 'active' ? '#E8F5E8' : '#FFF3E0' }
              ]}>
                <CheckCircle 
                  size={16} 
                  color={currentSubscription.status === 'active' ? '#32D74B' : '#FF9500'} 
                />
                <Text style={[
                  styles.statusText,
                  { color: currentSubscription.status === 'active' ? '#32D74B' : '#FF9500' }
                ]}>
                  {currentSubscription.status === 'active' ? 'Actif' : 'Annulé'}
                </Text>
              </View>
            </View>
            
            <View style={styles.billingInfo}>
              <Calendar size={16} color="#8E8E93" />
              <Text style={styles.billingText}>
                Prochaine facturation: {new Date(currentSubscription.nextBilling).toLocaleDateString('fr-FR')}
              </Text>
            </View>
          </View>
        </View>

        {/* Available Plans */}
        <View style={styles.plansSection}>
          <Text style={styles.sectionTitle}>Plans disponibles</Text>
          
          {plans.map((plan) => (
            <View 
              key={plan.id} 
              style={[
                styles.planCard,
                plan.popular && styles.popularPlan,
                currentSubscription.plan === plan.id && styles.currentPlanCard
              ]}
            >
              {plan.popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularText}>Populaire</Text>
                </View>
              )}
              
              <View style={styles.planHeader}>
                <View style={styles.planInfo}>
                  <Text style={styles.planName}>{plan.name}</Text>
                  <View style={styles.planPricing}>
                    <Text style={styles.planPrice}>{plan.price}</Text>
                    <Text style={styles.planPeriod}>{plan.period}</Text>
                  </View>
                </View>
                
                {currentSubscription.plan === plan.id && (
                  <View style={styles.currentBadge}>
                    <CheckCircle size={16} color="#32D74B" />
                    <Text style={styles.currentText}>Actuel</Text>
                  </View>
                )}
              </View>
              
              <View style={styles.featuresContainer}>
                {plan.features.map((feature, index) => (
                  <View key={index} style={styles.featureItem}>
                    <CheckCircle size={16} color="#32D74B" />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
                
                {plan.limitations?.map((limitation, index) => (
                  <View key={index} style={styles.limitationItem}>
                    <AlertCircle size={16} color="#FF9500" />
                    <Text style={styles.limitationText}>{limitation}</Text>
                  </View>
                ))}
              </View>
              
              {currentSubscription.plan !== plan.id && (
                <TouchableOpacity 
                  style={[
                    styles.selectButton,
                    plan.popular && styles.popularButton
                  ]}
                  onPress={() => handleUpgrade(plan.id)}
                >
                  <Text style={[
                    styles.selectButtonText,
                    plan.popular && styles.popularButtonText
                  ]}>
                    {plan.id === 'free' ? 'Rétrograder' : 'Choisir ce plan'}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Billing History */}
        <View style={styles.billingSection}>
          <Text style={styles.sectionTitle}>Historique de facturation</Text>
          
          <TouchableOpacity style={styles.billingItem}>
            <CreditCard size={20} color="#007AFF" />
            <View style={styles.billingDetails}>
              <Text style={styles.billingDate}>15 janvier 2024</Text>
              <Text style={styles.billingAmount}>9,99 € - Premium mensuel</Text>
            </View>
            <Text style={styles.billingStatus}>Payé</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.billingItem}>
            <CreditCard size={20} color="#007AFF" />
            <View style={styles.billingDetails}>
              <Text style={styles.billingDate}>15 décembre 2023</Text>
              <Text style={styles.billingAmount}>9,99 € - Premium mensuel</Text>
            </View>
            <Text style={styles.billingStatus}>Payé</Text>
          </TouchableOpacity>
        </View>

        {/* Cancel Subscription */}
        {currentSubscription.status === 'active' && currentSubscription.plan !== 'free' && (
          <View style={styles.cancelSection}>
            <TouchableOpacity style={styles.cancelButton} onPress={handleCancelSubscription}>
              <Text style={styles.cancelButtonText}>Annuler l'abonnement</Text>
            </TouchableOpacity>
            <Text style={styles.cancelNote}>
              Vous garderez l'accès à votre abonnement jusqu'à la fin de la période de facturation.
            </Text>
          </View>
        )}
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
  
  // Current subscription
  currentSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  currentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  currentTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  currentCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
  },
  currentInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  currentPlan: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
  },
  currentPrice: {
    fontSize: 18,
    fontWeight: '600',
    color: '#007AFF',
  },
  statusContainer: {
    marginBottom: 12,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  billingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  billingText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 6,
  },
  
  // Plans
  plansSection: {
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
  planCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    position: 'relative',
  },
  popularPlan: {
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
  },
  currentPlanCard: {
    borderColor: '#32D74B',
    backgroundColor: '#F0FFF0',
  },
  popularBadge: {
    position: 'absolute',
    top: -8,
    left: 20,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  popularText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  planInfo: {
    flex: 1,
  },
  planName: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  planPricing: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  planPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  planPeriod: {
    fontSize: 16,
    color: '#8E8E93',
    marginLeft: 2,
  },
  currentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  currentText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#32D74B',
    marginLeft: 4,
  },
  featuresContainer: {
    marginBottom: 16,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#000000',
    marginLeft: 8,
    flex: 1,
  },
  limitationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  limitationText: {
    fontSize: 14,
    color: '#8E8E93',
    marginLeft: 8,
    flex: 1,
  },
  selectButton: {
    backgroundColor: '#F2F2F7',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  popularButton: {
    backgroundColor: '#007AFF',
  },
  selectButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#007AFF',
  },
  popularButtonText: {
    color: '#FFFFFF',
  },
  
  // Billing history
  billingSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E5E5EA',
  },
  billingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F2F2F7',
  },
  billingDetails: {
    flex: 1,
    marginLeft: 12,
  },
  billingDate: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  billingAmount: {
    fontSize: 14,
    color: '#8E8E93',
  },
  billingStatus: {
    fontSize: 14,
    fontWeight: '500',
    color: '#32D74B',
  },
  
  // Cancel
  cancelSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#FFF5F5',
    borderWidth: 1,
    borderColor: '#FFEBEE',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#FF3B30',
  },
  cancelNote: {
    fontSize: 12,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 16,
  },
});