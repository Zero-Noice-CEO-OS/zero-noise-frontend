import { createAiService } from '@zero-noise/api/ai-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/ai-service'
export const aiService = createAiService(apiClient)
