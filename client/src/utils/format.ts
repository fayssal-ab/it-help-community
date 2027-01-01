/** Mise en forme des dates, des durées, des nombres et des extraits. */
export const dateFr = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })

/** « jeudi 31 décembre 2026 » */
export const aujourdhui = () => new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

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

/** « 5 min », « 2 h », « 3 j », puis « 30 oct. » : pour les lignes étroites. */
export function ilYACourt(iso: string) {
  const minutes = minutesEntre(iso)
  if (minutes < 60) return minutes < 1 ? "à l'instant" : `${minutes} min`
  const heures = Math.floor(minutes / 60)
  if (heures < 24) return `${heures} h`
  return heures < 168 ? `${Math.floor(heures / 24)} j` : new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

export const minutesEntre = (debut: string, fin: string | number = Date.now()) =>
  Math.max(0, Math.round((new Date(fin).getTime() - new Date(debut).getTime()) / 60_000))

/** « 12 min », « 3 h 20 », « 4 jours ». */
export function duree(minutes: number) {
  if (minutes < 1) return "moins d'une minute"
  if (minutes < 60) return `${minutes} min`
  const heures = Math.floor(minutes / 60)
  if (heures < 48) return minutes % 60 ? `${heures} h ${String(minutes % 60).padStart(2, '0')}` : `${heures} h`
  return `${Math.floor(heures / 24)} jours`
}

/** Un temps d'attente, volontairement arrondi : « 40 min », « 5 h », « 1 jour ». */
export function attente(depuis: string) {
  const minutes = minutesEntre(depuis)
  if (minutes < 60) return duree(minutes)
  const heures = Math.floor(minutes / 60)
  return heures < 24 ? `${heures} h` : compter(Math.floor(heures / 24), 'jour')
}

export const dateHeure = (iso: string) => new Date(iso).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

/** « de Yassine », « d'Imane ». Ni h ni y : « de Hassan », « de Yassine ». */
export const de = (nom: string) => (/^[aeiou]/i.test(nom.normalize('NFD')) ? `d'` : 'de ')

/** Texte d'un membre sans ses blocs de code, pour les extraits. */
export const extrait = (texte: string) =>
  texte.replace(/\s*:\s*```[\s\S]*?(```|$)/g, '… ').replace(/```[\s\S]*?(```|$)/g, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim().replace(/\s*:$/, '…')

/** 200 mots par minute. */
export const tempsLecture = (texte: string) => `${Math.max(1, Math.round(texte.split(/\s+/).length / 200))} min de lecture`

/** Comparaison sans accents ni majuscules : « Réseau » = « reseau ». */
export const normaliser = (texte: string) => texte.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/** « 12 Ko », « 3,4 Mo ». */
export const taille = (octets: number) =>
  octets < 1024 * 1024 ? `${Math.max(1, Math.round(octets / 1024))} Ko` : `${(octets / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} Mo`

/** Le premier bloc de code d'un texte, pour les extraits. */
export function premierCode(texte: string) {
  const bloc = /```([\w+-]*)[^\S\n]*\n?([\s\S]*?)```/.exec(texte)
  return bloc && { langage: bloc[1], code: bloc[2].replace(/\n$/, '') }
}
