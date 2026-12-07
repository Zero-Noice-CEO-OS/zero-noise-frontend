import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { aiService } from '@/services/ai-service';
import { useAuth } from '@/context/AuthContext';

export function useChatCoachMutation() {
  return useMutation({
    mutationFn: ({ message, history, chatId }: { message: string; history?: string[]; chatId?: string }) =>
      aiService.getChatCoach(message, history, chatId),
  });
}

export function useMorningCoachQuery() {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['morningCoachAdvice'],
    queryFn: () => aiService.getMorningCoachAdvice(),
    staleTime: 60000, // keep stale for 1 minute
    enabled: authReady && !!user,
  });
}

/**
 * AI answers are cached on the server while the user's data is unchanged, so the client
 * only needs to avoid refiring them: no refetch on window focus, no automatic retries.
 * React Query also shares one request between components (and React Strict Mode's double mount).
 */
const aiQueryOptions = { refetchOnWindowFocus: false, retry: false } as const;

export function useDashboardInsight() {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['aiInsight', 'dashboard', user?.id],
    queryFn: () => aiService.getDashboardInsight(),
    staleTime: 5 * 60_000,
    enabled: authReady && !!user,
    ...aiQueryOptions,
  });
}

export function useGoalInsight(goalId?: string) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['aiInsight', 'goal', goalId],
    queryFn: () => aiService.getGoalInsight(goalId as string),
    staleTime: 10 * 60_000,
    enabled: authReady && !!user && !!goalId,
    ...aiQueryOptions,
  });
}

export const coachUsageKey = (userId?: string) => ['coachUsage', userId];

/** Morning or Review snapshot on the Coach page: one request per mode, not one per mount. */
export function useCoachAdvice(mode: 'morning' | 'review', enabled: boolean) {
  const { authReady, user } = useAuth();
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ['coachAdvice', mode, user?.id],
    queryFn: async () => {
      const advice = await (mode === 'morning' ? aiService.getMorningCoachAdvice() : aiService.getDailyReviewAdvice());
      const queryKey = coachUsageKey(user?.id);
      if (advice.metadata?.fallbackUsed === false && queryClient.getQueryState(queryKey)) {
        void queryClient.invalidateQueries({ queryKey });
      }
      return advice;
    },
    staleTime: 10 * 60_000,
    enabled: enabled && authReady && !!user,
    ...aiQueryOptions,
  });
}

const strategicStatusKey = ['strategicCoachStatus'];

export function useStrategicCoachStatus(enabled: boolean) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: [...strategicStatusKey, user?.id],
    queryFn: () => aiService.getStrategicStatus(),
    enabled: enabled && authReady && !!user,
  });
}

export function useStrategicCoachMutation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (customQuestion?: string) => aiService.getStrategicAdvice(customQuestion),
    onSuccess: (advice) => {
      if ('locked' in advice) {
        queryClient.setQueryData([...strategicStatusKey, user?.id], advice.status);
      }
    },
  });
}
