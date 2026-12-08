import type { AxiosInstance } from 'axios'
import { createPublicResources } from './public-resources'
export { createApiTransport } from './transport'
export { createAuthService } from './auth-service'
export * from './public-resources'
import { createActivityService } from './activity-service'
export * from './activity-service'
import { createAiService } from './ai-service'
export * from './ai-service'
import { createDashboardService } from './dashboard-service'
export * from './dashboard-service'
import { createDailyLogsService } from './daily-logs-service'
export * from './daily-logs-service'
import { createDeepWorkService } from './deep-work-service'
export * from './deep-work-service'
import { createGoalService } from './goal-service'
export * from './goal-service'
import { createNotificationService } from './notification-service'
export * from './notification-service'
import { createOrganizationBilling } from './organization-billing'
export * from './organization-billing'
import { createReviewService } from './review-service'
export * from './review-service'
import { createSkillService } from './skill-service'
export * from './skill-service'
import { createSubscriptionService } from './subscription-service'
export * from './subscription-service'
import { createUserService } from './user-service'
export * from './user-service'
import { createV2Service } from './v2-service'
export * from './v2-service'

export function createServices(client: AxiosInstance, publicClient: AxiosInstance) {
  return {
    publicResources: createPublicResources(publicClient),
    activityService: createActivityService(client),
    aiService: createAiService(client),
    dashboardService: createDashboardService(client),
    dailyLogsService: createDailyLogsService(client),
    deepWorkService: createDeepWorkService(client),
    goalService: createGoalService(client),
    notificationService: createNotificationService(client),
    organizationBilling: createOrganizationBilling(client, publicClient),
    reviewService: createReviewService(client),
    skillService: createSkillService(client),
    subscriptionService: createSubscriptionService(client),
    userService: createUserService(client),
    v2Service: createV2Service(client),
  }
}
