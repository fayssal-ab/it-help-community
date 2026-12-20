import { ApiError } from './client'

export const messageErreur = (err: unknown) => (err instanceof ApiError ? err.message : 'Une erreur est survenue')

export function erreursChamps(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || typeof err.details !== 'object') return {}
  return Object.fromEntries(Object.entries(err.details).map(([champ, message]) => [champ, String(message)]))
}
