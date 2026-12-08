import { createUserService } from '@zero-noise/api/user-service'
import { apiClient } from './api-client'

export * from '@zero-noise/api/user-service'
export const userService = createUserService(apiClient)
