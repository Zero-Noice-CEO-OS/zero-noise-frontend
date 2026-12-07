import { useQuery, useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { deepWorkService, type DeepWorkSession, type PaginatedDeepWork } from '@/services/deep-work-service';
import { useAuth } from '@/context/AuthContext';

const activeSessionKey = ['activeDeepWorkSession'];
const historyKey = ['deepWorkHistory'];

async function syncSession(queryClient: QueryClient, session: DeepWorkSession) {
  const activeQuery = { queryKey: activeSessionKey };
  const historyQueries = { queryKey: historyKey };
  await Promise.all([
    queryClient.cancelQueries(activeQuery),
    queryClient.cancelQueries(historyQueries),
  ]);
  const ongoing = session.status === 'ACTIVE' || session.status === 'PAUSED';
  queryClient.setQueryData(activeSessionKey, ongoing ? session : null);
  queryClient.setQueriesData<PaginatedDeepWork>(historyQueries, (history) => history && ({
    ...history,
    data: history.data.map((entry) => entry.id === session.id ? { ...entry, ...session } : entry),
  }));
  return Promise.all([
    queryClient.invalidateQueries(activeQuery),
    queryClient.invalidateQueries(historyQueries),
  ]);
}

export function useActiveSession() {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: activeSessionKey,
    queryFn: () => deepWorkService.getActiveSession(),
    refetchOnWindowFocus: true,
    enabled: authReady && !!user,
  });
}

export function useDeepWorkHistory(params?: { page?: number; limit?: number }) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: [...historyKey, params],
    queryFn: () => deepWorkService.getHistory(params),
    enabled: authReady && !!user,
  });
}

export function useDeepWorkAnalytics() {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['deepWorkAnalytics'],
    queryFn: () => deepWorkService.getAnalytics(),
    enabled: authReady && !!user,
  });
}

export function useStartDeepWorkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { goalId?: string; plannedDurationMinutes: number; output?: string }) =>
      deepWorkService.startSession(data),
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: ['deepWorkAnalytics'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardToday'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardWeek'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
      return syncSession(queryClient, session);
    },
  });
}

export function usePauseDeepWorkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) =>
      deepWorkService.pauseSession(id, reason),
    onSuccess: (session) => syncSession(queryClient, session),
  });
}

export function useResumeDeepWorkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => deepWorkService.resumeSession(id),
    onSuccess: (session) => syncSession(queryClient, session),
  });
}

export function useCompleteDeepWorkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: { output: string; interruptions?: number } }) =>
      deepWorkService.completeSession(id, data),
    onSuccess: (session) => {
      queryClient.invalidateQueries({ queryKey: ['deepWorkAnalytics'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardToday'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardWeek'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
      return syncSession(queryClient, session);
    },
  });
}

export function useLogInterruptionMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deepWorkService.logInterruption(id),
    onSuccess: (session) => syncSession(queryClient, session),
  });
}

export function useUpdateDeepWorkMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        output?: string;
        goalId?: string;
        plannedDurationMinutes?: number;
        interruptions?: number;
      };
    }) => deepWorkService.updateSession(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activeDeepWorkSession'] });
    },
  });
}

export function useDeepWorkWeeklyHistory(params?: {
  goalId?: string;
  week?: string;
  from?: string;
  to?: string;
  minDuration?: string;
}) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['deepWorkWeeklyHistory', params],
    queryFn: () => deepWorkService.getWeeklyHistory(params),
    enabled: authReady && !!user,
  });
}
