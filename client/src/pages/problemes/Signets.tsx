import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_SIGNETS } from '../../api/social'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { CommunautesActives, DiscussionsRecentes } from '../../components/Contexte'
import Page from '../../components/Page'
import Publication from '../../components/problemes/Publication'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Probleme } from '../../types'

export default function Signets() {
  const { data, error, loading, reload } = useApi<{ problemes: Probleme[] }>(CHEMIN_SIGNETS)
  const [filtre, setFiltre] = useState<'tous' | 'resolus'>('tous')
  useTitre('Signets')
  const liste = (data?.problemes ?? []).filter((p) => filtre === 'tous' || p.statut === 'RESOLU')
  return (
    <Page aside={<><DiscussionsRecentes /><CommunautesActives /></>}>
      <EnTetePage titre="Signets">Vos publications gardées de côté. Vous seul les voyez.</EnTetePage>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.problemes.length === 0 ? <Vide titre="Aucun signet" illustration="signets">Le menu d'une publication permet de l'ajouter ici, pour la retrouver plus tard.<br /><Link to="/" className="btn mt-4">Parcourir le fil</Link></Vide>
        : (
          <>
            <div role="group" aria-label="Filtrer" className="carte onglets border-b-0">
              <button type="button" className="onglet" aria-pressed={filtre === 'tous'} onClick={() => setFiltre('tous')}>Tous</button>
              <button type="button" className="onglet" aria-pressed={filtre === 'resolus'} onClick={() => setFiltre('resolus')}>Avec une solution</button>
            </div>
            {liste.length ? liste.map((p) => <Publication key={p._id} probleme={p} />) : <Vide titre="Aucun signet résolu pour l'instant" illustration="signets" />}
          </>
        )}
    </Page>
  )
}
