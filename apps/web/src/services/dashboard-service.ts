import { createDashboardService } from '@zero-noise/api/dashboard-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/dashboard-service'
export const dashboardService = createDashboardService(apiClient)
