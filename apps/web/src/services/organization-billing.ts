import { createOrganizationBilling } from '@zero-noise/api/organization-billing'
import { apiClient, publicApiClient } from './api-client'

export * from '@zero-noise/api/organization-billing'
export const organizationBilling = createOrganizationBilling(apiClient, publicApiClient)

export function downloadBillingFile(file: Blob, name: string) {
  const url = URL.createObjectURL(file)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
