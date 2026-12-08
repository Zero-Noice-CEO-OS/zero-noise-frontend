import { createNotificationService } from '@zero-noise/api/notification-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/notification-service'
export const notificationService = {
  ...createNotificationService(apiClient),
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
}
