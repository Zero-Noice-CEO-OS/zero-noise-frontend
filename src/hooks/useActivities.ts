import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { activityService } from '@/services/activity-service';
import { useAuth } from '@/context/AuthContext';
import { useState, useEffect } from 'react';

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
    mutationFn: activityService.createActivity,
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
      data: Parameters<typeof activityService.updateActivity>[1];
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

export function useActivityCategorySuggestion(title: string, description: string, enabled: boolean) {
  const { authReady, user } = useAuth();
  const [input, setInput] = useState({ title: '', description: '' });
  const active = enabled && authReady && !!user && !!title;

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setInput({ title, description }), 250);
    return () => clearTimeout(timer);
  }, [active, title, description]);

  const current = active && input.title === title && input.description === description;
  const query = useQuery({
    queryKey: ['activity-category-suggestion', user?.id, input],
    queryFn: ({ signal }) => activityService.autoCategorize(input, signal),
    enabled: current,
    retry: false,
    staleTime: Infinity,
  });

  return {
    suggestion: current ? query.data : undefined,
    pending: active && (!current || query.isFetching),
    failed: current && query.isError,
  };
}
