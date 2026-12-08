import { createActivityService } from '@zero-noise/api/activity-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/activity-service'
export const activityService = createActivityService(apiClient)
