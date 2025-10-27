import axios from 'axios';
import crypto from 'crypto';
import { MpesaSTKPushRequest, MpesaCallbackPayload } from '../types/index.js';

const MPESA_SANDBOX_URL = 'https://sandbox.safaricom.co.ke';
const MPESA_PRODUCTION_URL = 'https://api.safaricom.co.ke';

class MpesaService {
  private consumerKey: string;
  private consumerSecret: string;
  private shortCode: string;
  private passKey: string;
  private callbackUrl: string;
  private environment: string;
  private baseUrl: string;
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  constructor() {
    this.consumerKey = process.env.MPESA_CONSUMER_KEY || '';
    this.consumerSecret = process.env.MPESA_CONSUMER_SECRET || '';
    this.shortCode = process.env.MPESA_SHORTCODE || '';
    this.passKey = process.env.MPESA_PASSKEY || '';
    this.callbackUrl = process.env.MPESA_CALLBACK_URL || '';
    this.environment = process.env.MPESA_ENVIRONMENT || 'sandbox';
    this.baseUrl = this.environment === 'sandbox' ? MPESA_SANDBOX_URL : MPESA_PRODUCTION_URL;
  }

  /**
   * Get OAuth access token from Daraja API
   */
  async getAccessToken(): Promise<string> {
    // Return cached token if still valid
    if (this.accessToken && this.tokenExpiry > Date.now()) {
      return this.accessToken;
    }

    try {
      const auth = Buffer.from(`${this.consumerKey}:${this.consumerSecret}`).toString('base64');
      
      const response = await axios.get(
        `${this.baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
        {
          headers: {
            Authorization: `Basic ${auth}`,
          },
        }
      );

      this.accessToken = response.data.access_token;
      // Token expires in 3600 seconds, cache for 3500 seconds
      this.tokenExpiry = Date.now() + 3500000;

      return this.accessToken;
    } catch (error) {
      console.error('Failed to get M-PESA access token:', error);
      throw new Error('Failed to authenticate with M-PESA');
    }
  }

  /**
   * Initiate STK Push for M-PESA payment
   */
  async initiateSTKPush(
    phoneNumber: string,
    amount: number,
    orderNumber: string,
    description: string
  ): Promise<{ checkoutRequestId: string; merchantRequestId: string }> {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = this.getTimestamp();
      const password = this.generatePassword(timestamp);

      const payload: MpesaSTKPushRequest = {
        BusinessShortCode: this.shortCode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: 'CustomerPayBillOnline',
        Amount: Math.round(amount),
        PartyA: this.formatPhoneNumber(phoneNumber),
        PartyB: this.shortCode,
        PhoneNumber: this.formatPhoneNumber(phoneNumber),
        CallBackURL: this.callbackUrl,
        AccountReference: orderNumber,
        TransactionDesc: description,
      };

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpush/v1/processrequest`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (response.data.ResponseCode !== '0') {
        throw new Error(response.data.ResponseDescription);
      }

      return {
        checkoutRequestId: response.data.CheckoutRequestID,
        merchantRequestId: response.data.MerchantRequestID,
      };
    } catch (error: any) {
      console.error('STK Push failed:', error.response?.data || error.message);
      throw new Error(`STK Push failed: ${error.message}`);
    }
  }

  /**
   * Query STK Push status
   */
  async querySTKPushStatus(
    checkoutRequestId: string,
    merchantRequestId: string
  ): Promise<any> {
    try {
      const accessToken = await this.getAccessToken();
      const timestamp = this.getTimestamp();
      const password = this.generatePassword(timestamp);

      const payload = {
        BusinessShortCode: this.shortCode,
        Password: password,
        Timestamp: timestamp,
        CheckoutRequestID: checkoutRequestId,
      };

      const response = await axios.post(
        `${this.baseUrl}/mpesa/stkpushquery/v1/query`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('STK Push query failed:', error.response?.data || error.message);
      throw new Error('Failed to query STK Push status');
    }
  }

  /**
   * Handle M-PESA callback
   */
  handleCallback(payload: MpesaCallbackPayload): {
    success: boolean;
    checkoutRequestId: string;
    resultCode: number;
    resultDesc: string;
    amount?: number;
    mpesaReceiptNumber?: string;
  } {
    const callback = payload.Body.stkCallback;
    const resultCode = callback.ResultCode;

    const result = {
      success: resultCode === 0,
      checkoutRequestId: callback.CheckoutRequestID,
      resultCode,
      resultDesc: callback.ResultDesc,
    };

    // Extract callback metadata if payment was successful
    if (resultCode === 0 && callback.CallbackMetadata) {
      const items = callback.CallbackMetadata.Item;
      const itemMap: Record<string, any> = {};

      items.forEach((item: any) => {
        itemMap[item.Name] = item.Value;
      });

      return {
        ...result,
        amount: itemMap.Amount,
        mpesaReceiptNumber: itemMap.MpesaReceiptNumber,
      };
    }

    return result;
  }

  /**
   * Generate M-PESA password
   */
  private generatePassword(timestamp: string): string {
    const data = this.shortCode + this.passKey + timestamp;
    return Buffer.from(data).toString('base64');
  }

  /**
   * Get current timestamp in format YYYYMMDDHHmmss
   */
  private getTimestamp(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    return `${year}${month}${day}${hours}${minutes}${seconds}`;
  }

  /**
   * Format phone number to 254XXXXXXXXX format
   */
  private formatPhoneNumber(phone: string): string {
    // Remove any non-digit characters
    let cleaned = phone.replace(/\D/g, '');

    // Handle different phone number formats
    if (cleaned.startsWith('0')) {
      cleaned = '254' + cleaned.substring(1);
    } else if (!cleaned.startsWith('254')) {
      cleaned = '254' + cleaned;
    }

    return cleaned;
  }
}

export default new MpesaService();
