import AsyncStorage from '@react-native-async-storage/async-storage';
import { randomUUID } from 'expo-crypto';

const KEY = 'plantrx-device-id';

let cached: string | null = null;

/**
 * Anonymous device id — the server-side key for free-scan counting.
 * Generated once, persisted locally. No PII: a random UUID that cannot be
 * linked to a person. "Delete my data" removes the server record; the local
 * id is regenerated on next use (as a fresh anonymous identity).
 */
export async function getDeviceId(): Promise<string> {
  if (cached) return cached;
  const stored = await AsyncStorage.getItem(KEY);
  if (stored) {
    cached = stored;
    return stored;
  }
  const fresh = randomUUID();
  await AsyncStorage.setItem(KEY, fresh);
  cached = fresh;
  return fresh;
}

export async function clearDeviceId(): Promise<void> {
  cached = null;
  await AsyncStorage.removeItem(KEY);
}
