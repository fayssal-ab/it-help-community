import { api } from './client'
import type { NotificationMembre, Pagination } from '../types'

export interface PageNotifications { notifications: NotificationMembre[]; nonLues: number; pagination: Pagination }

export function cheminNotifications({ page = 1, nonLues = false }: { page?: number; nonLues?: boolean } = {}) {
  const params = new URLSearchParams()
  if (nonLues) params.set('nonLues', '1')
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return `/notifications${query && `?${query}`}`
}
export const compterNonLues = () => api.get<{ nonLues: number }>('/notifications/compte')
export const marquerLue = (id: string) => api.post<{ nonLues: number }>(`/notifications/${id}/lue`)
export const toutMarquerLu = () => api.post<{ nonLues: number }>('/notifications/lues')
