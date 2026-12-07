import { apiClient } from './api-client';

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

export const notificationService = {
  async sendTest(): Promise<{ success: boolean }> {
    const response = await apiClient.post<{ success: boolean }>('/notifications/test');
    return response.data;
  },

  async listenForChanges(signal: AbortSignal, onChange: () => void) {
    const response = await apiClient.get<ReadableStream<Uint8Array>>('/notifications/events', {
      adapter: 'fetch',
      responseType: 'stream',
      signal,
    });
    const reader = response.data.getReader();
    try {
      while (!signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value?.length) onChange();
      }
    } finally {
      reader.releaseLock();
    }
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
};
