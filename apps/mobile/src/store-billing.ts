import Constants, { ExecutionEnvironment } from 'expo-constants'
import { Platform } from 'react-native'
import { api } from './session'

export const STORE_PRODUCT_IDS: Record<string, { productId: string; billingCycle: string }> = {
  Starter: { productId: 'com.zeronoise.ceoos.starter.monthly', billingCycle: 'monthly' },
  'Founder Pro': { productId: 'com.zeronoise.ceoos.founder_pro.yearly', billingCycle: 'yearly' },
  'Founder Elite': { productId: 'com.zeronoise.ceoos.founder_elite.6years', billingCycle: '6-years' },
  'Lifetime Founder': { productId: 'com.zeronoise.ceoos.lifetime_founder', billingCycle: 'lifetime' },
}

export const isStoreBillingActivated = process.env.EXPO_PUBLIC_ENABLE_STORE_BILLING === 'true'
export const supportsNativeStore =
  (Platform.OS === 'ios' || Platform.OS === 'android') &&
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient

type IapModule = {
  initConnection?: () => Promise<boolean>
  endConnection?: () => Promise<void>
  requestPurchase?: (params: { sku?: string; skus?: string[] }) => Promise<any>
  requestSubscription?: (params: { sku: string }) => Promise<any>
  getAvailablePurchases?: () => Promise<any[]>
  finishTransaction?: (params: { purchase: any; isConsumable?: boolean }) => Promise<void>
}

async function loadIap(): Promise<IapModule | null> {
  try {
    // Optional native IAP bridge; present in development/production store builds when configured.
    const modName = 'react-native-iap'
    const mod = await import(/* @vite-ignore */ modName) as IapModule
    return mod
  } catch {
    return null
  }
}

export async function purchaseNativePlan(planName: string): Promise<{ status: string }> {
  if (!isStoreBillingActivated) {
    throw new Error('Live App Store / Google Play purchases are not activated yet. Enable EXPO_PUBLIC_ENABLE_STORE_BILLING after store product approval.')
  }
  if (!supportsNativeStore) {
    throw new Error('Native store billing requires an iOS or Android development/production build.')
  }
  const spec = STORE_PRODUCT_IDS[planName]
  if (!spec) throw new Error(`No store product is mapped for ${planName}.`)

  const iap = await loadIap()
  if (!iap?.initConnection || (!iap.requestPurchase && !iap.requestSubscription)) {
    throw new Error('Native store billing module is not linked in this build.')
  }

  await iap.initConnection()
  try {
    const isSub = planName === 'Starter' || planName === 'Founder Pro'
    const purchase = isSub && iap.requestSubscription
      ? await iap.requestSubscription({ sku: spec.productId })
      : await iap.requestPurchase?.(Platform.OS === 'android' ? { skus: [spec.productId] } : { sku: spec.productId })
    const record = Array.isArray(purchase) ? purchase[0] : purchase
    if (!record) throw new Error('Purchase was cancelled or did not return a receipt.')
    if (record.purchaseStateAndroid === 4 || record.transactionState === 'deferred') {
      return { status: 'pending' }
    }

    const transactionId = String(record.transactionId || record.orderId || record.purchaseToken || '')
    const receiptData = String(record.transactionReceipt || record.purchaseToken || '')
    if (!transactionId || !receiptData) throw new Error('Store receipt payload is incomplete.')

    await api.subscriptionService.verifyStoreReceipt({
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
      productId: spec.productId,
      planName,
      billingCycle: spec.billingCycle,
      transactionId,
      receiptData,
      purchaseToken: record.purchaseToken,
      packageName: Constants.expoConfig?.android?.package,
    })

    await iap.finishTransaction?.({ purchase: record, isConsumable: false }).catch(() => {})
    return { status: 'verified' }
  } finally {
    await iap.endConnection?.().catch(() => {})
  }
}

export async function restoreNativePurchases(): Promise<{ restored: boolean }> {
  if (!isStoreBillingActivated) {
    throw new Error('Live App Store / Google Play purchase restoration is not activated yet.')
  }
  if (!supportsNativeStore) {
    throw new Error('Native store purchase restoration requires an iOS or Android development/production build.')
  }
  const iap = await loadIap()
  if (!iap?.initConnection || !iap.getAvailablePurchases) {
    throw new Error('Native store billing module is not linked in this build.')
  }

  await iap.initConnection()
  try {
    const purchases = await iap.getAvailablePurchases()
    const mapped = (purchases ?? [])
      .filter((p) => p?.productId && (p.transactionId || p.orderId || p.purchaseToken))
      .map((p) => ({
        productId: String(p.productId),
        transactionId: String(p.transactionId || p.orderId || p.purchaseToken),
        receiptData: String(p.transactionReceipt || p.purchaseToken || ''),
        purchaseToken: p.purchaseToken ? String(p.purchaseToken) : undefined,
      }))
    if (!mapped.length) throw new Error('No previous store purchases were found for this account.')
    await api.subscriptionService.restoreStorePurchases({
      platform: Platform.OS === 'ios' ? 'ios' : 'android',
      purchases: mapped,
    })
    return { restored: true }
  } finally {
    await iap.endConnection?.().catch(() => {})
  }
}
