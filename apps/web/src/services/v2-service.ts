import { createV2Service } from '@zero-noise/api/v2-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/v2-service'
export const v2Service = createV2Service(apiClient)
