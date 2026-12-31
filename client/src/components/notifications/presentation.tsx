/** Ce que dit une notification et où elle mène. */
import type { ReactNode } from 'react'
import type { NotificationMembre, TypePublication } from '../../types'
import type { IconName } from '../Icon'

const VOTRE: Record<TypePublication, string> = { PROBLEME: 'votre question', DISCUSSION: 'votre discussion', ARTICLE: 'votre article', PROJET: 'votre projet' }

export function icone({ type, reaction }: NotificationMembre): { icon: IconName; fond: string } {
  switch (type) {
    case 'REPONSE': return { icon: 'reponse', fond: 'bg-p-bleu' }
    case 'COMMENTAIRE': return { icon: 'commentaire', fond: 'bg-p-nuit' }
    case 'REPONSE_ACCEPTEE': return { icon: 'check', fond: 'bg-ok' }
    case 'SALON_OUVERT': return { icon: 'salon', fond: 'bg-p-violet' }
    case 'SOLUTION_PUBLIEE': return { icon: 'check', fond: 'bg-ok' }
    case 'REACTION': return { icon: reaction === 'MERCI' ? 'merci' : reaction === 'MEME_PROBLEME' ? 'meme' : 'utile', fond: 'bg-p-corail' }
  }
}

export function phrase({ type, reaction, reponse, probleme }: NotificationMembre): ReactNode {
  const titre = <span className="font-medium text-ink">« {probleme.titre} »</span>
  const objet = reponse ? 'votre réponse à' : VOTRE[probleme.type ?? 'PROBLEME']
  switch (type) {
    case 'REPONSE': return <>a répondu à votre question {titre}</>
    case 'COMMENTAIRE': return <>a commenté {objet} {titre}</>
    case 'REPONSE_ACCEPTEE': return <>a retenu votre réponse comme solution de {titre}</>
    case 'SALON_OUVERT': return <>a ouvert un salon d'aide sur votre question {titre}</>
    case 'SOLUTION_PUBLIEE': return <>a publié la solution écrite en salon pour {titre}</>
    case 'REACTION':
      if (reaction === 'MEME_PROBLEME') return <>rencontre le même problème que vous : {titre}</>
      return <>{reaction === 'MERCI' ? 'vous remercie pour' : 'a trouvé utile'} {objet} {titre}</>
  }
}

export function destination({ type, probleme, reponse, salon }: NotificationMembre) {
  if (type === 'SALON_OUVERT' && salon) return `/salons/${salon}`
  return `/problemes/${probleme._id}${reponse ? `#reponse-${reponse}` : ''}`
}
