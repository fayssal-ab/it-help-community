import { useNavigate, useParams } from 'react-router-dom'
import { cheminModification, modifierProbleme, type SaisieProbleme } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { peutGerer } from '../../utils/problemes'
import ProblemeForm from '../../components/problemes/ProblemeForm'
import { useApi } from '../../hooks/useApi'
import type { Probleme } from '../../types'

export default function ModifierProbleme() {
  const { id = '' } = useParams()
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<{ probleme: Probleme }>(cheminModification(id))
  if (loading) return <Chargement />
  if (error || !data) return <div className="mx-auto max-w-3xl"><Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} /></div>
  if (!peutGerer(user, data.probleme)) {
    return <div className="mx-auto mt-10 max-w-md"><Vide titre="Accès refusé">Seul l'auteur du problème ou un administrateur peut le modifier.</Vide></div>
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
    navigate(`/problemes/${p._id}`, { replace: true, state: { flash: modifie ? 'Problème modifié' : 'Aucune modification à enregistrer' } })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-tight">Modifier le problème</h1>
        {p.images.length > 0 && <p className="text-muted">Les images déjà publiées sont conservées et ne peuvent pas être changées.</p>}
      </header>
      <ProblemeForm initial={initial} action="Enregistrer les modifications" onSubmit={enregistrer} onCancel={() => navigate(`/problemes/${p._id}`, { replace: true })} />
    </div>
  )
}
