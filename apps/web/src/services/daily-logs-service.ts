import { createDailyLogsService } from '@zero-noise/api/daily-logs-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/daily-logs-service'
export const dailyLogsService = createDailyLogsService(apiClient)
