import type { AxiosInstance } from 'axios'

export const organizationPlans = ['Team', 'Enterprise'] as const
export type OrganizationPlan = (typeof organizationPlans)[number]
export type OrganizationCycle = 'monthly' | 'yearly'
export type OrganizationSelection = { plan: OrganizationPlan; billingCycle: OrganizationCycle; seats: number }
export type OrganizationCatalog = Record<OrganizationPlan, { monthly: number; yearly: number; minSeats: number; maxSeats: number }>
type Term = { plan: OrganizationPlan; billingCycle: OrganizationCycle; seats: number; renewalSeats: number | null; expiresAt: string }
export type OrganizationBilling = { name: string; subscription: Term | null; members: number; active: boolean }
type Cost = { id: string; subtotal: number; credit: number; tax: number; amount: number; periodStart: string; periodEnd: string; validUntil: string }
export type OrganizationCheckout = Cost & ({ kind: 'credit' } | { kind: 'razorpay'; key: string; razorpayOrderId: string })
export type OrganizationQuote = Omit<Cost, 'id' | 'validUntil'>
export type OrganizationPayment = { checkoutId: string; paymentId?: string; signature?: string }
export type EnterpriseReport = {
  from: string; to: string; members: number
  summary: {
    ceoScore: number | null; deepWorkHours: number; wastePercent: number | null
    goalCompletionPercent: number | null; sharedGoals: number; completedGoals: number; capabilityGrowth: number | null
  }
  days: Array<{ date: string; ceoScore: number | null; deepWorkHours: number; activityMinutes: number; wastePercent: number | null; capabilityScore: number | null }>
}

const path = (teamId: string) => '/subscriptions/teams/' + teamId
export function createOrganizationBilling(apiClient: AxiosInstance, publicApiClient: AxiosInstance) {
  return {
    catalog: async () => {
      const { data } = await publicApiClient.get<{ data: OrganizationCatalog }>('/subscriptions/organization-plans')
      return data.data
    },
    details: async (teamId: string) => (await apiClient.get<OrganizationBilling>(path(teamId))).data,
    quote: async (teamId: string, selection: OrganizationSelection) =>
      (await apiClient.post<OrganizationQuote>(path(teamId) + '/quote', selection)).data,
    checkout: async (teamId: string, selection: OrganizationSelection) =>
      (await apiClient.post<OrganizationCheckout>(path(teamId) + '/checkout', selection)).data,
    confirm: async (teamId: string, payment: OrganizationPayment) =>
      (await apiClient.post<{ active: boolean; invoice: { id: string; invoiceNumber: string } }>(path(teamId) + '/confirm', payment)).data,
    renewalSeats: async (teamId: string, seats: number) => apiClient.patch(path(teamId) + '/renewal-seats', { seats }),
    invoice: async (id: string) => (await apiClient.get<Blob>('/subscriptions/invoice/' + id, { responseType: 'blob' })).data,
    invoiceBytes: async (id: string) => (await apiClient.get<ArrayBuffer>('/subscriptions/invoice/' + id, { responseType: 'arraybuffer' })).data,
    report: async (teamId: string, from: string, to: string) =>
      (await apiClient.get<EnterpriseReport>('/analytics/enterprise/' + teamId, { params: { from, to } })).data,
    export: async (teamId: string, from: string, to: string) =>
      (await apiClient.get<Blob>('/analytics/enterprise/' + teamId + '/export', { params: { from, to }, responseType: 'blob' })).data,
    exportBytes: async (teamId: string, from: string, to: string) =>
      (await apiClient.get<ArrayBuffer>('/analytics/enterprise/' + teamId + '/export', { params: { from, to }, responseType: 'arraybuffer' })).data,
  }
}

const formatter = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0 })
export const formatPaise = (amount: number) => formatter.format(amount / 100)

export const organizationSelectionKey = 'organization-plan-intent'
