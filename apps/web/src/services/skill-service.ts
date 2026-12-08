import { createSkillService } from '@zero-noise/api/skill-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/skill-service'
export const skillService = createSkillService(apiClient)
