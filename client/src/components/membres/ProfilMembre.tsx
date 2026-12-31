/** Le profil complet : le même pour soi et pour les autres, avec en plus l'édition pour soi. */
import type { ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useApi } from '../../hooks/useApi'
import type { Contribution, Utilisateur } from '../../types'
import { Chargement, Erreur } from '../commun/etats'
import Page from '../Page'
import APropos, { EnBref } from './APropos'
import FicheMembre, { type Onglet } from './FicheMembre'
import Registre from './Registre'

export default function ProfilMembre({ user, action, edition }: { user: Utilisateur; action?: ReactNode; edition?: ReactNode }) {
  const [params] = useSearchParams()
  const { data, error, loading, reload } = useApi<{ contributions: Contribution[] }>(`/utilisateurs/${encodeURIComponent(user.id)}/contributions`)
  const soi = Boolean(edition)
  const demande = params.get('onglet')
  const onglet: Onglet = demande === 'a-propos' || (demande === 'modifier' && soi) ? demande : 'activite'

  return (
    <Page large>
      <FicheMembre user={user} soi={soi} onglet={onglet} contributions={data?.contributions} action={onglet !== 'modifier' && action} />
      {onglet === 'modifier' ? edition
        : onglet === 'a-propos' ? <APropos user={user} soi={soi} />
        : (
          <div className="grid items-start gap-4 max-md:gap-2 lg:grid-cols-[20rem_minmax(0,1fr)]">
            <div className="lg:sticky lg:top-[4.5rem]"><EnBref user={user} soi={soi} /></div>
            <div className="min-w-0 space-y-4 max-md:space-y-2">
              {loading ? <Chargement />
                : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
                : <Registre contributions={data.contributions} soi={soi} />}
            </div>
          </div>
        )}
    </Page>
  )
}
