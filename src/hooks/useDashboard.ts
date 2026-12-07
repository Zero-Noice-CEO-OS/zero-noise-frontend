import { useQuery } from '@tanstack/react-query';
import { dashboardService } from '@/services/dashboard-service';
import { useAuth } from '@/context/AuthContext';

export function useDashboardSummary(enabled = true, staleTime?: number) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['dashboardSummary'],
    queryFn: () => dashboardService.getSummary(),
    enabled: enabled && authReady && !!user,
    staleTime,
  });
}

export function useDashboardToday(enabled = true, staleTime?: number) {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['dashboardToday'],
    queryFn: () => dashboardService.getTodayOverview(),
    enabled: enabled && authReady && !!user,
    staleTime,
  });
}

export function useDashboardWeek() {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['dashboardWeek'],
    queryFn: () => dashboardService.getWeeklyOverview(),
    enabled: authReady && !!user,
  });
}

export function useDashboardAnalytics() {
  const { authReady, user } = useAuth();
  return useQuery({
    queryKey: ['dashboardAnalytics'],
    queryFn: () => dashboardService.getAnalytics(),
    enabled: authReady && !!user,
  });
}
