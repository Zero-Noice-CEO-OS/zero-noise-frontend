import type { AxiosInstance } from 'axios'

export interface SubscriptionDetails {
  subscription: {
    plan: string;
    billingCycle: string;
    status: string;
    startedAt: string | null;
    expiresAt: string | null;
    nextRenewalAt: string | null;
    autoRenew: boolean;
    razorpaySubId?: string | null;
  };
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    planName: string;
    amountPaid: number;
    taxAmount: number;
    status: string;
    createdAt: string;
    teamName?: string | null;
    seatCount?: number | null;
  }>;
  usage: {
    aiRequests: number;
    aiRequestLimit: number;
    activeGoals: number;
    deepWorkHours: number;
    reportsGenerated: number;
  };
}

export function createSubscriptionService(apiClient: AxiosInstance) {
  return {
    async getDetails(): Promise<SubscriptionDetails> {
      const response = await apiClient.get<SubscriptionDetails>('/subscriptions/me');
      return response.data;
    },

    async purchase(data: {
      planName: string;
      billingCycle: string;
      name: string;
      email: string;
      mobileNumber: string;
      autoRenew: boolean;
      razorpayPaymentId?: string;
      razorpaySubscriptionId?: string;
      razorpaySignature?: string;
      method?: string;
    }): Promise<any> {
      const response = await apiClient.post('/subscriptions/purchase', data);
      return response.data;
    },

    async calculateUpgrade(data: { planName: string; billingCycle: string }): Promise<any> {
      const response = await apiClient.post('/subscriptions/calculate-upgrade', data);
      return response.data;
    },

    async upgrade(data: { planName: string; billingCycle: string }): Promise<any> {
      const response = await apiClient.post('/subscriptions/upgrade', data);
      return response.data;
    },

    async cancel(): Promise<any> {
      const response = await apiClient.post('/subscriptions/cancel');
      return response.data;
    },

    async toggleAutoRenew(autoRenew: boolean): Promise<any> {
      const response = await apiClient.post('/subscriptions/autorenew', { autoRenew });
      return response.data;
    },

    async verifyStoreReceipt(data: {
      platform: 'ios' | 'android';
      productId: string;
      planName: string;
      billingCycle: string;
      transactionId: string;
      receiptData: string;
      purchaseToken?: string;
      packageName?: string;
    }): Promise<any> {
      const response = await apiClient.post('/subscriptions/verify-store-receipt', data);
      return response.data;
    },

    async restoreStorePurchases(data: {
      platform: 'ios' | 'android';
      purchases: Array<{
        productId: string;
        transactionId: string;
        receiptData: string;
        purchaseToken?: string;
      }>;
    }): Promise<any> {
      const response = await apiClient.post('/subscriptions/restore-store-purchases', data);
      return response.data;
    },
  }
}
