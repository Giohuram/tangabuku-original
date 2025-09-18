import { Platform } from 'react-native';
import { API_BASE_URL } from './api';
import { secureStorage } from './secureStorage';

type FlexPayMethod = 'mobile_money' | 'card';

interface FlexPayInitiateResponse {
  success: boolean;
  message: string;
  orderNumber?: string;
  redirectUrl?: string;
}

interface FlexPayCheckResponse {
  success: boolean;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
  orderId?: string;
  message?: string;
}

class FlexPayService {
  private async getAuthToken(): Promise<string> {
    // Get the auth token from secure storage
    const token = await secureStorage.getAuthToken();
    if (!token) {
      throw new Error('No authentication token found');
    }
    return token;
  }

  /**
   * Initiate a payment with FlexPay
   */
  async initiatePayment(
    method: FlexPayMethod,
    amount: number,
    phoneNumber?: string,
    orderId: string
  ): Promise<FlexPayInitiateResponse> {
    try {
      const token = await this.getAuthToken();
      
      // Clean phone number format if provided
      let formattedPhone = phoneNumber;
      if (phoneNumber) {
        formattedPhone = phoneNumber.replace(/[^0-9]/g, '');
        if (formattedPhone.startsWith('0')) {
          formattedPhone = '243' + formattedPhone.slice(1);
        }
      }

      const response = await fetch(`${API_BASE_URL}/paiement/flexpay`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          method,
          amount,
          phone: formattedPhone,
          orderId,
          // Platform info for tracking
          platform: Platform.OS,
          version: '1.0.0', // TODO: Get from app version
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to initiate payment');
      }

      return data as FlexPayInitiateResponse;
    } catch (error: any) {
      console.error('[FLEXPAY] Payment initiation error:', error);
      throw new Error(error.message || 'Failed to initiate payment');
    }
  }

  /**
   * Check payment status
   */
  async checkPaymentStatus(orderId: string): Promise<FlexPayCheckResponse> {
    try {
      const token = await this.getAuthToken();
      
      const response = await fetch(`${API_BASE_URL}/paiement/check?orderId=${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to check payment status');
      }

      return data as FlexPayCheckResponse;
    } catch (error: any) {
      console.error('[FLEXPAY] Payment check error:', error);
      throw new Error(error.message || 'Failed to check payment status');
    }
  }

  /**
   * Handle FlexPay callback (for web redirects)
   */
  handleCallback(url: string): { orderId: string; status: 'success' | 'cancel' | 'error' } | null {
    // Handle FlexPay callback URL and extract parameters
    const urlObj = new URL(url);
    
    // Check if this is a FlexPay callback
    if (urlObj.pathname.includes('/paiement/success')) {
      const orderId = urlObj.searchParams.get('orderId');
      if (orderId) {
        return { orderId, status: 'success' };
      }
    } else if (urlObj.pathname.includes('/paiement/cancel')) {
      const orderId = urlObj.searchParams.get('orderId');
      if (orderId) {
        return { orderId, status: 'cancel' };
      }
    } else if (urlObj.pathname.includes('/paiement/error')) {
      const orderId = urlObj.searchParams.get('orderId');
      if (orderId) {
        return { orderId, status: 'error' };
      }
    }
    
    return null;
  }
}

export const flexpayService = new FlexPayService();
