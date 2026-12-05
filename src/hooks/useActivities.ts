import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { activityService, type AutoCategorizeResult } from '@/services/activity-service';
import { useAuth } from '@/context/AuthContext';
import { useState, useEffect, useCallback, useRef } from 'react';

export function useActivities(params?: {
  page?: number;
  limit?: number;
  category?: string;
  from?: string;
  to?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
  searchQuery?: string;
}) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['activities', params],
    queryFn: () => activityService.getActivities(params),
    enabled: authReady && !!user,
  });
}

export function useCreateActivityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: {
      title: string;
      category: string;
      durationMinutes: number;
      valueScore: number;
      goalId?: string | null;
      startedAt?: string;
      endedAt?: string;
    }) => activityService.createActivity(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activitySummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardToday'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardWeek'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
    },
  });
}

export function useUpdateActivityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        title?: string;
        category?: string;
        durationMinutes?: number;
        valueScore?: number;
        goalId?: string | null;
      };
    }) => activityService.updateActivity(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activitySummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardToday'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardWeek'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
    },
  });
}

export function useDeleteActivityMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => activityService.deleteActivity(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activitySummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardSummary'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardToday'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardWeek'] });
      queryClient.invalidateQueries({ queryKey: ['dashboardAnalytics'] });
    },
  });
}

export function useActivitySummary(params?: { from?: string; to?: string }) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['activitySummary', params],
    queryFn: () => activityService.getSummary(params),
    enabled: authReady && !!user,
  });
}

export function useActivitiesWeeklyHistory(params?: {
  category?: string;
  goalId?: string;
  week?: string;
  from?: string;
  to?: string;
}) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['activitiesWeeklyHistory', params],
    queryFn: () => activityService.getWeeklyHistory(params),
    enabled: authReady && !!user,
  });
}

export function useAutoCategorize() {
  const { authReady, user } = useAuth();
  return useMutation({
    mutationFn: (title: string) => activityService.autoCategorize(title),
  });
}

export function useDebounceAutoCategorize(
  title: string,
  debounceMs = 400
): AutoCategorizeResult | null {
  const autoCategorize = useAutoCategorize();
  const [result, setResult] = useState<AutoCategorizeResult | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const prevTitleRef = useRef<string>('');

  useEffect(() => {
    const trimmed = title.trim();

    if (trimmed.length < 3) {
      setResult(null);
      if (timerRef.current) clearTimeout(timerRef.current);
      prevTitleRef.current = trimmed;
      return;
    }

    if (trimmed === prevTitleRef.current) return;

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(() => {
      autoCategorize
        .mutateAsync(trimmed)
        .then((res) => setResult(res))
        .catch(() => setResult(null));
    }, debounceMs);

    prevTitleRef.current = trimmed;

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [title, debounceMs, autoCategorize]);

  return result;
}
