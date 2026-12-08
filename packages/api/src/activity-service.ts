import type { AxiosInstance } from 'axios'

export type ActivityCategory = 'Build' | 'Sell' | 'Lead' | 'Learn' | 'Maintain' | 'Waste';

/** Activity Value Score scale, shared by forms, cards and the backend (1-5). */
export const VALUE_SCORE = { min: 1, max: 5, default: 4 } as const;

export interface Activity {
  id: string;
  userId: string;
  goalId: string | null;
  title: string;
  description: string | null;
  category: ActivityCategory;
  durationMinutes: number;
  valueScore: number; // 1-5, the same scale the backend validates and scores
  startedAt: string;
  endedAt: string;
  createdAt: string;
  updatedAt: string;
  goal?: { id: string; title: string } | null;
}

export interface PaginatedActivities {
  data: Activity[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AutoCategorizeResult {
  category: ActivityCategory;
  reason: string;
}

export interface ActivitySummary {
  totalDurationMinutes: number;
  timeAllocation: Record<string, number>;
  categoryTotals: Record<string, number>;
  valueScoreAverage: number;
  activityCounts?: Record<string, number>;
  totalHours?: number;
  categoryAllocation?: Record<string, number>;
  averageValueScore?: number;
  noiseAlertsCount?: number;
  noiseAlerts: {
    noiseDetected: boolean;
    noisePercentage: number;
    recommendation: string;
  };
  weeklyHistory?: Array<{ day: string; dateStr: string; minutes: number; isFuture: boolean }>;
}

export function createActivityService(apiClient: AxiosInstance) {
  return {
    async getActivity(id: string): Promise<Activity> {
      return (await apiClient.get<Activity>(`/activities/${id}`)).data;
    },
    async getActivities(params?: {
      page?: number;
      limit?: number;
      category?: string;
      from?: string;
      to?: string;
      sortBy?: string;
      order?: 'asc' | 'desc';
      searchQuery?: string;
    }): Promise<PaginatedActivities> {
      const response = await apiClient.get<PaginatedActivities>('/activities', { params });
      return response.data;
    },

    async createActivity(data: {
      title: string;
      description?: string;
      category?: ActivityCategory;
      durationMinutes: number;
      valueScore: number;
      goalId?: string | null;
      startedAt?: string;
      endedAt?: string;
    }): Promise<Activity> {
      const started = data.startedAt || new Date().toISOString();
      const ended = data.endedAt || new Date(new Date(started).getTime() + data.durationMinutes * 60000).toISOString();
      
      const response = await apiClient.post<Activity>('/activities', {
        ...data,
        startedAt: started,
        endedAt: ended,
      });
      return response.data;
    },

    async updateActivity(
      id: string,
      data: {
        title?: string;
        description?: string;
        category?: ActivityCategory;
        durationMinutes?: number;
        valueScore?: number;
        goalId?: string | null;
      }
    ): Promise<Activity> {
      const response = await apiClient.patch<Activity>(`/activities/${id}`, data);
      return response.data;
    },

    async deleteActivity(id: string): Promise<{ message: string }> {
      const response = await apiClient.delete<{ message: string }>(`/activities/${id}`);
      return response.data;
    },

    async getSummary(params?: { from?: string; to?: string }): Promise<ActivitySummary> {
      const from = params?.from || new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      const to = params?.to || new Date().toISOString().split('T')[0];
      const response = await apiClient.get<ActivitySummary>('/activities/summary', { params: { from, to } });
      return response.data;
    },

    async autoCategorize(data: { title: string; description: string }, signal: AbortSignal): Promise<AutoCategorizeResult> {
      const response = await apiClient.post<AutoCategorizeResult>('/activities/auto-categorize', data, { signal });
      return response.data;
    },

    async getWeeklyHistory(params?: {
      category?: string;
      goalId?: string;
      week?: string;
      from?: string;
      to?: string;
    }): Promise<{
      weeks: Array<{ weekNumber: number; label: string; startDate: string; endDate: string }>;
      selectedWeek: {
        weekNumber: number;
        label: string;
        startDate: string;
        endDate: string;
        days: Array<{
          date: string;
          dayName: string;
          dateStr: string;
          totalMinutes: number;
          isFuture: boolean;
        }>;
        activities: Activity[];
      } | null;
    }> {
      const response = await apiClient.get('/activities/weekly-history', { params });
      return response.data;
    },
  }
}
