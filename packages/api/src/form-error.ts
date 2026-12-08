import { isAxiosError } from 'axios';

export function formError(error: unknown, fallback: string): string {
  if (!isAxiosError(error) || error.response?.status !== 400) return fallback;
  const message: unknown = error.response.data?.message;
  const messages = Array.isArray(message) ? message : [message];
  const validation = messages.filter((item): item is string => typeof item === 'string' && !!item.trim());
  return validation.join(' ') || fallback;
}
