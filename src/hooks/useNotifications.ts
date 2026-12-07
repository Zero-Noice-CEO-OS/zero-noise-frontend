import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { notificationService } from '@/services/notification-service';
import { useAuth } from '@/context/AuthContext';

export function useNotificationsList(params?: { page?: number; limit?: number }) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['notificationsList', user?.id, params],
    queryFn: () => notificationService.getNotifications(params),
    enabled: authReady && !!user,
    refetchInterval: 30000,
  });
}

export function useUnreadNotificationsCount() {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['unreadNotificationsCount', user?.id],
    queryFn: () => notificationService.getUnreadCount(),
    refetchInterval: 30000,
    enabled: authReady && !!user,
  });
}

export function useNotificationUpdates() {
  const { authReady, user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!authReady || !userId) return;
    const connection = new AbortController();
    let retry: ReturnType<typeof setTimeout>;

    async function connect() {
      try {
        await notificationService.listenForChanges(connection.signal, () => {
          void queryClient.invalidateQueries({ queryKey: ['notificationsList', userId] });
          void queryClient.invalidateQueries({ queryKey: ['unreadNotificationsCount', userId] });
        });
      } catch {
        // The existing queries keep polling while the connection is unavailable.
      }
      if (!connection.signal.aborted) retry = setTimeout(connect, 3000);
    }

    void connect();
    return () => {
      connection.abort();
      clearTimeout(retry);
    };
  }, [authReady, userId, queryClient]);
}

export function useSendTestNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: notificationService.sendTest,
    onSuccess: () => Promise.all([
      queryClient.invalidateQueries({ queryKey: ['notificationsList'] }),
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationsCount'] }),
    ]),
  });
}

export function useMarkReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => notificationService.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationsList'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationsCount'] });
    },
  });
}

export function useMarkAllReadMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => notificationService.markAllRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notificationsList'] });
      queryClient.invalidateQueries({ queryKey: ['unreadNotificationsCount'] });
    },
  });
}
