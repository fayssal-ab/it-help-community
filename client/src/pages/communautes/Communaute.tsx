import { useParams } from 'react-router-dom'
import { CHEMIN_COMMUNAUTES } from '../../api/social'
import BoutonSuivre from '../../components/BoutonSuivre'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { CommunautesActives, SalonsOuverts } from '../../components/Contexte'
import Page from '../../components/Page'
import ListeProblemes from '../../components/problemes/ListeProblemes'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFiltres } from '../../hooks/useFiltres'
import { useTitre } from '../../hooks/useTitre'
import type { Communaute as Donnees } from '../../types'
import { compter } from '../../utils/format'
import { TYPES } from '../../utils/problemes'

export default function Communaute() {
  const { id = '' } = useParams()
  const { data, error, loading, reload } = useApi<{ communautes: Donnees[] }>(CHEMIN_COMMUNAUTES)
  const { filtres: { type, page }, changer, allerPage } = useFiltres()
  const c = data?.communautes.find((x) => x._id === id)
  useTitre(c?.libelle ?? 'Communauté')
  if (loading) return <Chargement />
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
  if (!c) return <Vide titre="Cette communauté n'existe pas" />
  return (
    <Page aside={<><CommunautesActives /><SalonsOuverts /></>}>
      <EnTetePage titre={c.libelle} action={<BoutonSuivre communaute={c._id} nom={c.libelle} onChange={reload} />}>{c.description && `${c.description}. `}<span className="text-muted">{compter(c.membres, 'membre')}, {compter(c.publications, 'publication')}</span></EnTetePage>
      <div role="group" aria-label="Filtrer par nature" className="onglets">
        {[{ value: '', pluriel: 'Tout' }, ...TYPES].map((t) => <button key={t.value} type="button" className="onglet" aria-pressed={type === t.value} onClick={() => changer({ type: t.value })}>{t.pluriel}</button>)}
      </div>
      <ListeProblemes key={id} filtres={{ categorie: id, type, page }} onPage={allerPage} vide={type ? 'Aucune publication de cette nature' : 'Rien n’a encore été publié ici'} />
    </Page>
  )
}
