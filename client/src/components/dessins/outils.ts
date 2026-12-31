/** Couleurs, tracés et hasard reproductible communs à tous les dessins. */
export type Ton = 'bleu' | 'corail' | 'ambre' | 'menthe' | 'violet' | 'nuit'

export const FOND = 'var(--fond)'
export const ton = (t: Ton) => `var(--p-${t})`
/** Teinte claire en mode clair, sourde en mode sombre. */
export const pale = (t: Ton, part = 28) => `color-mix(in srgb, var(--p-${t}) ${part}%, var(--fond))`
export const melange = (a: Ton, b: Ton, part = 65) => `color-mix(in srgb, var(--p-${a}) ${part}%, var(--p-${b}))`

/** Toujours foncé et toujours clair, quel que soit le thème : `--p-nuit` et `--fond` s'inversent entre les deux. */
export const ENCRE = 'fill-p-nuit dark:fill-fond'
export const PAPIER = 'fill-fond dark:fill-p-nuit'

/** Rectangle aux angles arrondis, sauf en haut à droite où il est coupé. */
export const biseau = (x: number, y: number, l: number, h: number, coupe = 10, r = 5) =>
  `M${x + r} ${y}h${l - r - coupe}l${coupe} ${coupe}v${h - coupe - r}a${r} ${r} 0 0 1-${r} ${r}h-${l - 2 * r}a${r} ${r} 0 0 1-${r}-${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r}-${r}z`

/** Tuile de 40 des emblèmes et des technologies. */
export const TUILE = biseau(0, 0, 40, 40, 11, 9)

/** Suite de nombres entre 0 et 1, toujours la même pour un même texte. */
export function hasard(graine: string) {
  let n = 2166136261
  for (const c of graine) n = Math.imul(n ^ c.codePointAt(0)!, 16777619)
  return () => {
    n = Math.imul(n ^ (n >>> 15), 2246822507) + 0x6d2b79f5 | 0
    return ((n ^ (n >>> 13)) >>> 0) / 4294967296
  }
}
