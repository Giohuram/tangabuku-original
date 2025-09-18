import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Platform, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { flexpayService } from '../../services/flexpayService';
import { useAuth } from '../../contexts/AuthContext';
import { MaterialIcons } from '@expo/vector-icons';

type PaymentMethod = 'mobile_money' | 'card';

const FlexPayScreen = () => {
  const router = useRouter();
  const { orderId, amount } = useLocalSearchParams<{ orderId: string; amount: string }>();
  const { isAuthenticated } = useAuth();
  
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('mobile_money');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'pending' | 'success' | 'failed' | 'cancelled'>('idle');
  const [checkingStatus, setCheckingStatus] = useState(false);

  // Handle deep linking for payment callbacks
  useEffect(() => {
    if (Platform.OS === 'web') return; // Web handles callbacks differently
    
    const handleDeepLink = (event: { url: string }) => {
      const result = flexpayService.handleCallback(event.url);
      if (result) {
        handlePaymentCallback(result);
      }
    };

    // Listen for deep links when the app is opened from a URL
    const subscription = Linking.addEventListener('url', handleDeepLink);
    
    // Check if the app was opened from a URL
    Linking.getInitialURL().then(url => {
      if (url) {
        handleDeepLink({ url });
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  const handlePaymentCallback = (result: { orderId: string; status: 'success' | 'cancel' | 'error' }) => {
    if (result.status === 'success') {
      setPaymentStatus('success');
      // In a real app, you might want to navigate to a success screen
      Alert.alert('Paiement réussi', 'Votre paiement a été traité avec succès.');
    } else if (result.status === 'cancel') {
      setPaymentStatus('cancelled');
      Alert.alert('Paiement annulé', 'Vous avez annulé le paiement.');
    } else {
      setPaymentStatus('failed');
      Alert.alert('Erreur de paiement', 'Une erreur est survenue lors du traitement de votre paiement.');
    }
  };

  const handlePayment = async () => {
    if (!orderId || !amount) {
      Alert.alert('Erreur', 'Informations de commande manquantes');
      return;
    }

    if (selectedMethod === 'mobile_money' && !phoneNumber) {
      Alert.alert('Erreur', 'Veuillez entrer un numéro de téléphone');
      return;
    }

    setIsLoading(true);
    setPaymentStatus('pending');

    try {
      const result = await flexpayService.initiatePayment(
        selectedMethod,
        parseFloat(amount),
        phoneNumber,
        orderId
      );

      if (selectedMethod === 'card' && result.redirectUrl) {
        // For card payments, open the payment URL in the browser
        const canOpen = await Linking.canOpenURL(result.redirectUrl);
        if (canOpen) {
          await Linking.openURL(result.redirectUrl);
          // Start polling for payment status
          pollPaymentStatus(orderId);
        } else {
          throw new Error('Impossible d\'ouvrir la page de paiement');
        }
      } else if (selectedMethod === 'mobile_money') {
        // For mobile money, show a success message and start polling
        Alert.alert(
          'Paiement initié', 
          'Veuillez valider le paiement sur votre téléphone. Vous serez notifié une fois le paiement confirmé.'
        );
        pollPaymentStatus(orderId);
      }
    } catch (error: any) {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
      Alert.alert('Erreur', error.message || 'Une erreur est survenue lors du traitement de votre paiement');
    } finally {
      setIsLoading(false);
    }
  };

  const pollPaymentStatus = async (orderId: string) => {
    if (checkingStatus) return;
    
    setCheckingStatus(true);
    let attempts = 0;
    const maxAttempts = 30; // 5 minutes with 10-second intervals
    
    const checkStatus = async () => {
      try {
        const result = await flexpayService.checkPaymentStatus(orderId);
        
        if (result.status === 'PAID') {
          setPaymentStatus('success');
          Alert.alert('Paiement réussi', 'Votre paiement a été traité avec succès.');
          return true;
        } else if (result.status === 'FAILED' || result.status === 'CANCELLED') {
          setPaymentStatus('failed');
          Alert.alert('Paiement échoué', 'Le paiement a échoué ou a été annulé.');
          return true;
        }
        
        // Continue polling if still pending
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 10000); // Check every 10 seconds
        } else {
          setPaymentStatus('failed');
          Alert.alert('Délai dépassé', 'Le délai de traitement du paiement a été dépassé.');
          return true;
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 10000);
        } else {
          setPaymentStatus('failed');
          Alert.alert('Erreur', 'Impossible de vérifier le statut du paiement. Veuillez vérifier votre connexion internet.');
          return true;
        }
      }
      return false;
    };
    
    await checkStatus();
    setCheckingStatus(false);
  };

  if (!isAuthenticated) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          Vous devez être connecté pour effectuer un paiement.
        </Text>
      </View>
    );
  }

  if (!orderId || !amount) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>
          Informations de commande manquantes.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Paiement sécurisé</Text>
      <Text style={styles.amount}>Montant: {parseFloat(amount).toFixed(2)} USD</Text>
      
      <View style={styles.methodContainer}>
        <Text style={styles.sectionTitle}>Méthode de paiement</Text>
        
        <TouchableOpacity 
          style={[styles.methodButton, selectedMethod === 'mobile_money' && styles.selectedMethod]}
          onPress={() => setSelectedMethod('mobile_money')}
          disabled={isLoading}
        >
          <MaterialIcons 
            name={selectedMethod === 'mobile_money' ? 'radio-button-checked' : 'radio-button-unchecked'} 
            size={24} 
            color={selectedMethod === 'mobile_money' ? '#007AFF' : '#8E8E93'} 
          />
          <Text style={styles.methodText}>Mobile Money</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.methodButton, selectedMethod === 'card' && styles.selectedMethod]}
          onPress={() => setSelectedMethod('card')}
          disabled={isLoading}
        >
          <MaterialIcons 
            name={selectedMethod === 'card' ? 'radio-button-checked' : 'radio-button-unchecked'} 
            size={24} 
            color={selectedMethod === 'card' ? '#007AFF' : '#8E8E93'} 
          />
          <Text style={styles.methodText}>Carte de crédit/débit</Text>
        </TouchableOpacity>
        
        {selectedMethod === 'mobile_money' && (
          <View style={styles.phoneInputContainer}>
            <Text style={styles.inputLabel}>Numéro de téléphone</Text>
            <View style={styles.phoneInput}>
              <Text style={styles.prefix}>+243</Text>
              <TextInput
                style={styles.phoneInputField}
                placeholder="Votre numéro de téléphone"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                editable={!isLoading}
              />
            </View>
          </View>
        )}
      </View>
      
      <View style={styles.paymentInfo}>
        <Text style={styles.infoText}>
          {selectedMethod === 'mobile_money' 
            ? 'Vous recevrez une demande de paiement sur votre téléphone.'
            : 'Vous serez redirigé vers une page sécurisée pour saisir vos informations de carte.'}
        </Text>
      </View>
      
      <TouchableOpacity 
        style={[styles.payButton, (isLoading || checkingStatus) && styles.disabledButton]}
        onPress={handlePayment}
        disabled={isLoading || checkingStatus}
      >
        {isLoading || checkingStatus ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.payButtonText}>
            Payer {parseFloat(amount).toFixed(2)} USD
          </Text>
        )}
      </TouchableOpacity>
      
      {paymentStatus === 'pending' && (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="small" color="#007AFF" />
          <Text style={styles.statusText}>
            Traitement de votre paiement...
          </Text>
        </View>
      )}
      
      {paymentStatus === 'success' && (
        <View style={[styles.statusContainer, styles.successContainer]}>
          <MaterialIcons name="check-circle" size={24} color="#34C759" />
          <Text style={[styles.statusText, styles.successText]}>
            Paiement réussi !
          </Text>
        </View>
      )}
      
      {(paymentStatus === 'failed' || paymentStatus === 'cancelled') && (
        <View style={[styles.statusContainer, styles.errorContainer]}>
          <MaterialIcons name="error-outline" size={24} color="#FF3B30" />
          <Text style={[styles.statusText, styles.errorText]}>
            {paymentStatus === 'failed' 
              ? 'Le paiement a échoué. Veuillez réessayer.' 
              : 'Paiement annulé. Aucun montant n\'a été débité.'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F5F5F5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  amount: {
    fontSize: 20,
    fontWeight: '600',
    color: '#007AFF',
    marginBottom: 24,
    textAlign: 'center',
  },
  methodContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    color: '#1C1C1E',
  },
  methodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  selectedMethod: {
    backgroundColor: '#F2F7FF',
  },
  methodText: {
    fontSize: 16,
    marginLeft: 12,
    color: '#1C1C1E',
  },
  phoneInputContainer: {
    marginTop: 16,
  },
  inputLabel: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 8,
  },
  phoneInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C7C7CC',
    borderRadius: 8,
    overflow: 'hidden',
  },
  prefix: {
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#1C1C1E',
    backgroundColor: '#F2F2F7',
    height: 44,
    textAlignVertical: 'center',
  },
  phoneInputField: {
    flex: 1,
    height: 44,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#1C1C1E',
  },
  paymentInfo: {
    backgroundColor: '#E5F2FF',
    padding: 16,
    borderRadius: 8,
    marginBottom: 24,
  },
  infoText: {
    color: '#007AFF',
    fontSize: 14,
    lineHeight: 20,
  },
  payButton: {
    backgroundColor: '#007AFF',
    borderRadius: 10,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  disabledButton: {
    backgroundColor: '#A7A7AA',
    shadowOpacity: 0,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    padding: 12,
    borderRadius: 8,
  },
  successContainer: {
    backgroundColor: '#E7F9E9',
  },
  errorContainer: {
    backgroundColor: '#FFEBEE',
  },
  statusText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '500',
  },
  successText: {
    color: '#34C759',
  },
  errorText: {
    color: '#FF3B30',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default FlexPayScreen;
