import * as SecureStore from 'expo-secure-store'

const devicePushKey = 'zero-noise.native.push'
type Registration = { userId: string; token: string }

export async function getDevicePush(userId: string) {
  const value = await SecureStore.getItemAsync(devicePushKey)
  if (!value) return null
  const registration = JSON.parse(value) as Registration
  return registration.userId === userId ? registration.token : null
}

export function saveDevicePush(registration: Registration) {
  return SecureStore.setItemAsync(devicePushKey, JSON.stringify(registration))
}

export async function unregisterPush(userId: string, unregister: (token: string) => Promise<void>) {
  const token = await getDevicePush(userId)
  if (!token) return
  await unregister(token)
  await SecureStore.deleteItemAsync(devicePushKey)
}
