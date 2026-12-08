import { createReviewService } from '@zero-noise/api/review-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/review-service'
export const reviewService = createReviewService(apiClient)
