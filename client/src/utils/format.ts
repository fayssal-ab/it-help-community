/** Mise en forme des dates et des nombres. */
export const dateFr = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

export const compter = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`

/** « il y a 2 heures » pendant une semaine, puis la date complète. */
export function ilYA(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000)
  if (minutes < 1) return "à l'instant"
  const relatif = new Intl.RelativeTimeFormat('fr', { numeric: 'auto' })
  if (minutes < 60) return relatif.format(-minutes, 'minute')
  if (minutes < 24 * 60) return relatif.format(-Math.floor(minutes / 60), 'hour')
  const jours = Math.floor(minutes / (24 * 60))
  return jours < 7 ? relatif.format(-jours, 'day') : dateFr(iso)
}
