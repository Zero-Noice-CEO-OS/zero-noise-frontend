import { createSubscriptionService } from '@zero-noise/api/subscription-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/subscription-service'
export const subscriptionService = createSubscriptionService(apiClient)
