export interface User {
  id: string;
  name: string;
  email: string;
  mobileNumber?: string | null;
  timezone: string;
  role: string;
  onboardingCompletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export * from "./validation"

export * from './plans'
export * from './activity-filters'
export * from './navigation'
