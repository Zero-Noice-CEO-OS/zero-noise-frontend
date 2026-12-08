import { createDeepWorkService } from '@zero-noise/api/deep-work-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/deep-work-service'
export const deepWorkService = createDeepWorkService(apiClient)
