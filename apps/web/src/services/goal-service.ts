import { createGoalService } from '@zero-noise/api/goal-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/goal-service'
export const goalService = createGoalService(apiClient)
