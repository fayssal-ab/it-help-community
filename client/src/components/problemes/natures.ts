/** L'icône et la couleur de chaque nature de publication. */
import type { TypePublication } from '../../types'
import type { IconName } from '../Icon'

export const NATURES: Record<TypePublication, { icon: IconName; texte: string; fond: string; raccourci: string }> = {
  PROBLEME: { icon: 'question', texte: 'text-p-corail', fond: 'bg-p-corail', raccourci: 'Question' },
  DISCUSSION: { icon: 'discussion', texte: 'text-p-bleu', fond: 'bg-p-bleu', raccourci: 'Discussion' },
  ARTICLE: { icon: 'article', texte: 'text-p-menthe', fond: 'bg-p-menthe', raccourci: 'Article' },
  PROJET: { icon: 'projet', texte: 'text-p-violet', fond: 'bg-p-violet', raccourci: 'Projet' },
}
