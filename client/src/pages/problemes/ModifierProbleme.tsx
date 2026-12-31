import { useNavigate, useParams } from 'react-router-dom'
import { cheminModification, modifierProbleme, type SaisieProbleme } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { peutGerer } from '../../utils/problemes'
import Page from '../../components/Page'
import ProblemeForm from '../../components/problemes/ProblemeForm'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Probleme } from '../../types'

export default function ModifierProbleme() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  useTitre('Modifier')
  const { data, error, loading, reload } = useApi<{ probleme: Probleme }>(cheminModification(id))
  if (loading) return <Page><Chargement /></Page>
  if (error || !data) return <Page><Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} /></Page>
  if (!peutGerer(user, data.probleme)) {
    return <Page><Vide titre="Accès refusé">Seul l'auteur de la publication ou un administrateur peut la modifier.</Vide></Page>
  }
  return <Formulaire key={id} probleme={data.probleme} />
}

function Formulaire({ probleme: p }: { probleme: Probleme }) {
  const navigate = useNavigate()
  const initial: SaisieProbleme = {
    titre: p.titre, description: p.description, categorie: p.categorie?._id ?? '', tags: p.tags, systeme: p.systeme, urgent: p.urgent,
  }

  async function enregistrer(saisie: SaisieProbleme) {
    const cles = Object.keys(initial) as (keyof SaisieProbleme)[]
    const changements = Object.fromEntries(
      cles.filter((c) => JSON.stringify(saisie[c]) !== JSON.stringify(initial[c])).map((c) => [c, saisie[c]]),
    ) as Partial<SaisieProbleme>
    const modifie = Object.keys(changements).length > 0
    if (modifie) await modifierProbleme(p._id, changements)
    navigate(`/problemes/${p._id}`, { replace: true, state: { flash: modifie ? 'Publication modifiée' : 'Aucune modification à enregistrer' } })
  }

  return (
    <Page>
      <EnTetePage titre="Modifier la publication">{p.images.length > 0 && 'Les images déjà publiées sont conservées et ne peuvent pas être changées.'}</EnTetePage>
      <ProblemeForm type={p.type} initial={initial} action="Enregistrer les modifications" onSubmit={enregistrer} onCancel={() => navigate(`/problemes/${p._id}`, { replace: true })} />
    </Page>
  )
}
