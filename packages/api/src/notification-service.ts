import type { AxiosInstance } from 'axios'

export interface NotificationItem {
  id: string;
  userId: string;
  type: 'REMINDER' | 'NUDGE' | 'SUMMARY' | 'ALERT';
  title: string;
  message: string;
  status: 'UNREAD' | 'READ';
  readAt: string | null;
  createdAt: string;
}

export interface PaginatedNotifications {
  data: NotificationItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface NotificationPreferences {
  morningReminder: boolean;
  eveningReminder: boolean;
  weeklyReminder: boolean;
  monthlyReminder: boolean;
  goalReminder: boolean;
  deepWorkReminder: boolean;
}

export function createNotificationService(apiClient: AxiosInstance) {
  return {
    async sendTest(): Promise<{ success: boolean }> {
      const response = await apiClient.post<{ success: boolean }>('/notifications/test');
      return response.data;
    },

    async registerNativeDevice(token: string) {
      await apiClient.post('/notifications/native-push', { token }, { timeout: 5000 });
    },

    async unregisterNativeDevice(token: string) {
      await apiClient.delete('/notifications/native-push', { data: { token }, timeout: 3500 });
    },

    async getPushStatus(endpoint?: string): Promise<{ enabled: boolean; publicKey: string | null }> {
      const response = await apiClient.post<{ enabled: boolean; publicKey: string | null }>(
        '/notifications/push/status', { endpoint },
      );
      return response.data;
    },

    async subscribeToPush(endpoint: string, p256dh: string, auth: string) {
      await apiClient.post('/notifications/push', { endpoint, p256dh, auth });
    },

    async unsubscribeFromPush(endpoint: string) {
      await apiClient.delete('/notifications/push', { data: { endpoint } });
    },

    async getNotifications(params?: { page?: number; limit?: number }): Promise<PaginatedNotifications> {
      const response = await apiClient.get<PaginatedNotifications>('/notifications', { params });
      return response.data;
    },

    async getUnreadCount(): Promise<{ count: number }> {
      const response = await apiClient.get<{ count: number }>('/notifications/unread-count');
      return response.data;
    },

    async markAllRead(): Promise<{ count: number }> {
      const response = await apiClient.patch<{ count: number }>('/notifications/read-all');
      return response.data;
    },

    async markRead(id: string): Promise<NotificationItem> {
      const response = await apiClient.patch<NotificationItem>(`/notifications/${id}/read`);
      return response.data;
    },

    async getPreferences(): Promise<NotificationPreferences> {
      const response = await apiClient.get<NotificationPreferences>('/notifications/preferences');
      return response.data;
    },

    async updatePreferences(data: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
      const response = await apiClient.patch<NotificationPreferences>('/notifications/preferences', data);
      return response.data;
    },
  }
}
