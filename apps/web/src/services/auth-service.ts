import { createAuthService } from '@zero-noise/api'
import { apiClient, executeRefreshToken } from './api-client'

export type { User } from '@zero-noise/core'
export type { LoginResponse, RefreshResponse } from '@zero-noise/api/auth-service'
export const authService = createAuthService(apiClient, executeRefreshToken)
