import { useState, useCallback } from 'react';
import { Alert, Platform, Linking } from 'react-native';
import { flexpayService } from '../services/flexpayService';

type PaymentMethod = 'mobile_money' | 'card';
type PaymentStatus = 'idle' | 'pending' | 'success' | 'failed' | 'cancelled';

interface UseFlexPayProps {
  onSuccess?: (orderId: string) => void;
  onFailure?: (error: Error) => void;
  onCancel?: () => void;
}

const useFlexPay = ({ onSuccess, onFailure, onCancel }: UseFlexPayProps = {}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('idle');
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);

  // Handle deep linking for payment callbacks
  const handleDeepLink = useCallback((url: string) => {
    const result = flexpayService.handleCallback(url);
    if (!result) return false;

    if (result.status === 'success') {
      setPaymentStatus('success');
      if (onSuccess) onSuccess(result.orderId);
    } else if (result.status === 'cancel') {
      setPaymentStatus('cancelled');
      if (onCancel) onCancel();
    } else {
      setPaymentStatus('failed');
      if (onFailure) onFailure(new Error('Payment failed'));
    }
    
    return true;
  }, [onSuccess, onFailure, onCancel]);

  // Initialize deep link listener
  const initDeepLinkListener = useCallback(() => {
    if (Platform.OS === 'web') return;

    const handleUrl = (event: { url: string }) => {
      handleDeepLink(event.url);
    };

    // Listen for deep links when the app is opened from a URL
    const subscription = Linking.addEventListener('url', handleUrl);
    
    // Check if the app was opened from a URL
    Linking.getInitialURL().then(url => {
      if (url) {
        handleDeepLink(url);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [handleDeepLink]);

  // Process payment with FlexPay
  const processPayment = useCallback(async (
    method: PaymentMethod,
    amount: number,
    orderId: string,
    phoneNumber?: string
  ) => {
    if (!orderId || amount <= 0) {
      const error = new Error('Invalid order details');
      setPaymentStatus('failed');
      if (onFailure) onFailure(error);
      throw error;
    }

    if (method === 'mobile_money' && !phoneNumber) {
      const error = new Error('Phone number is required for mobile money');
      setPaymentStatus('failed');
      if (onFailure) onFailure(error);
      throw error;
    }

    setIsProcessing(true);
    setPaymentStatus('pending');
    setCurrentOrderId(orderId);

    try {
      const result = await flexpayService.initiatePayment(
        method,
        amount,
        phoneNumber,
        orderId
      );

      // For card payments, open the payment URL in the browser
      if (method === 'card' && result.redirectUrl) {
        const canOpen = await Linking.canOpenURL(result.redirectUrl);
        if (canOpen) {
          await Linking.openURL(result.redirectUrl);
          // Start polling for payment status
          pollPaymentStatus(orderId);
        } else {
          throw new Error('Could not open payment page');
        }
      } else if (method === 'mobile_money') {
        // For mobile money, start polling for status
        pollPaymentStatus(orderId);
      }

      return result;
    } catch (error: any) {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
      if (onFailure) onFailure(error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  }, [onFailure]);

  // Poll payment status
  const pollPaymentStatus = useCallback(async (orderId: string) => {
    let attempts = 0;
    const maxAttempts = 30; // 5 minutes with 10-second intervals
    
    const checkStatus = async () => {
      try {
        const result = await flexpayService.checkPaymentStatus(orderId);
        
        if (result.status === 'PAID') {
          setPaymentStatus('success');
          if (onSuccess) onSuccess(orderId);
          return true;
        } else if (result.status === 'FAILED' || result.status === 'CANCELLED') {
          setPaymentStatus('failed');
          if (onFailure) onFailure(new Error('Payment failed or was cancelled'));
          return true;
        }
        
        // Continue polling if still pending
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 10000); // Check every 10 seconds
        } else {
          setPaymentStatus('failed');
          if (onFailure) onFailure(new Error('Payment processing timed out'));
          return true;
        }
      } catch (error) {
        console.error('Error checking payment status:', error);
        attempts++;
        if (attempts < maxAttempts) {
          setTimeout(checkStatus, 10000);
        } else {
          setPaymentStatus('failed');
          if (onFailure) onFailure(error as Error);
          return true;
        }
      }
      return false;
    };
    
    return checkStatus();
  }, [onSuccess, onFailure]);

  // Reset payment state
  const resetPayment = useCallback(() => {
    setPaymentStatus('idle');
    setCurrentOrderId(null);
    setIsProcessing(false);
  }, []);

  return {
    // State
    isProcessing,
    paymentStatus,
    currentOrderId,
    
    // Methods
    processPayment,
    resetPayment,
    initDeepLinkListener,
    handleDeepLink,
    
    // Status helpers
    isIdle: paymentStatus === 'idle',
    isPending: paymentStatus === 'pending',
    isSuccess: paymentStatus === 'success',
    isFailed: paymentStatus === 'failed',
    isCancelled: paymentStatus === 'cancelled',
  };
};

export default useFlexPay;
