import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { Icon } from '../../components/Icon'
import { peutGerer, STATUTS } from '../../utils/problemes'
import ProblemeCard from '../../components/problemes/ProblemeCard'
import SupprimerProbleme from '../../components/problemes/SupprimerProbleme'
import { Alert } from '../../components/ui'
import { CHEMIN_MES_DEMANDES } from '../../api/problemes'
import { useApi } from '../../hooks/useApi'
import type { Probleme } from '../../types'

export default function MesDemandes() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<{ problemes: Probleme[] }>(CHEMIN_MES_DEMANDES)
  const [succes, setSucces] = useState<string | null>(null)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold tracking-tight">Mes demandes</h1>
          <p className="text-muted">Suivez les problèmes que vous avez publiés.</p>
        </div>
        <Link to="/problemes/nouveau" className="btn btn-lime"><Icon name="plus" className="size-4" />Publier un problème</Link>
      </header>
      {succes && <Alert tone="success">{succes}</Alert>}
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.problemes.length === 0 ? <Vide titre="Vous n'avez aucune demande">Décrivez votre problème : la communauté vous aidera.</Vide>
        : STATUTS.map((s) => {
          const groupe = data.problemes.filter((p) => p.statut === s.value)
          return groupe.length > 0 && (
            <section key={s.value} className="space-y-5">
              <h2 className="text-[17px] font-bold">{s.pluriel} <span className="font-normal text-muted">({groupe.length})</span></h2>
              {groupe.map((p) => (
                <ProblemeCard key={p._id} probleme={user ? { ...p, auteur: { _id: user.id, prenom: user.prenom, nom: user.nom, role: user.role } } : p} actions={peutGerer(user, p) && (
                  <>
                    <Link to={`/problemes/${p._id}/modifier`} className="btn"><Icon name="edit" className="size-4" />Modifier</Link>
                    <SupprimerProbleme probleme={p} onDeleted={() => { setSucces('Problème supprimé'); reload() }} />
                  </>
                )} />
              ))}
            </section>
          )
        })}
    </div>
  )
}
