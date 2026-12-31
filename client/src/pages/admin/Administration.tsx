/** Administration (BF09) : chiffres clés, comptes et modération des publications. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { changerStatut, CHEMIN_STATS, cheminComptes, modererProbleme } from '../../api/admin'
import { messageErreur } from '../../api/erreurs'
import { cheminProblemes } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import ChampRecherche from '../../components/commun/ChampRecherche'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import PaginationListe from '../../components/commun/PaginationListe'
import { Nature } from '../../components/problemes/Etat'
import { Alert, EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Pagination, Probleme, StatsAdmin, Utilisateur } from '../../types'
import { compter, dateFr } from '../../utils/format'

export default function Administration() {
  const stats = useApi<{ stats: StatsAdmin }>(CHEMIN_STATS)
  useTitre('Administration')
  return (
    <div className="min-h-dvh border-line lg:border-r">
      <div>
      <EnTetePage titre="Administration" />
      {stats.error ? <Erreur message={stats.error} onRetry={stats.reload} /> : <Chiffres stats={stats.data?.stats} />}
      </div>
      <Comptes onChange={stats.reload} />
      <Publications onChange={stats.reload} />
    </div>
  )
}

function Chiffres({ stats: s }: { stats?: StatsAdmin }) {
  const cartes = [
    { nom: 'Comptes', valeur: s?.utilisateurs, detail: s && `${compter(s.helpers, 'Helper')}, ${compter(s.suspendus, 'suspendu')}` },
    { nom: 'Publications', valeur: s?.problemes, detail: s && `${compter(s.resolus, 'problème')} résolu${s.resolus > 1 ? 's' : ''}` },
    { nom: 'Réponses', valeur: s?.reponses },
    { nom: 'Commentaires', valeur: s?.commentaires },
  ]
  return (
    <dl className="grid grid-cols-2 border-b border-line md:grid-cols-4 md:divide-x md:divide-line">
      {cartes.map((c) => (
        <div key={c.nom} className="px-4 py-3.5">
          <dt className="text-sm text-ink-2">{c.nom}</dt>
          <dd className="titre text-xl tabular-nums">{c.valeur ?? '…'}</dd>
          <dd className="min-h-5 text-[13px] text-muted">{c.detail}</dd>
        </div>
      ))}
    </dl>
  )
}

function Comptes({ onChange }: { onChange: () => void }) {
  const [q, setQ] = useState('')
  const [statut, setStatut] = useState('')
  const { data, error, loading, reload } = useApi<{ utilisateurs: Utilisateur[]; total: number }>(cheminComptes(q, statut))
  return (
    <section aria-labelledby="titre-comptes" className="space-y-4 border-b border-line px-4 py-5">
      <h2 id="titre-comptes" className="titre-section">Comptes</h2>
      <div className="flex flex-wrap gap-3">
        <div className="min-w-0 flex-1 basis-60">
          <ChampRecherche type="search" value={q} onChange={setQ} placeholder="Nom ou e-mail" aria-label="Rechercher un compte" />
        </div>
        <select className="input w-auto" value={statut} onChange={(e) => setStatut(e.target.value)} aria-label="Filtrer par statut">
          <option value="">Tous les statuts</option>
          <option value="ACTIF">Actifs</option>
          <option value="SUSPENDU">Suspendus</option>
        </select>
      </div>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.utilisateurs.length === 0 ? <Vide titre="Aucun compte trouvé" />
        : (
          <>
            <TableComptes initial={data.utilisateurs} onChange={onChange} />
            {data.total > data.utilisateurs.length && <p className="text-[13px] text-muted">{data.utilisateurs.length} comptes affichés sur {data.total}. Précisez la recherche pour voir les autres.</p>}
          </>
        )}
    </section>
  )
}

function TableComptes({ initial, onChange }: { initial: Utilisateur[]; onChange: () => void }) {
  const { user: moi } = useAuth()
  const [comptes, setComptes] = useState(initial)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function basculer(u: Utilisateur) {
    setBusy(u.id)
    setError(null)
    try {
      const { user } = await changerStatut(u.id, u.statut === 'ACTIF' ? 'SUSPENDU' : 'ACTIF')
      setComptes((l) => l.map((x) => (x.id === user.id ? user : x)))
      onChange()
    } catch (err) {
      setError(messageErreur(err))
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      {error && <Alert>{error}</Alert>}
      <div className="overflow-x-auto border-t border-line">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line text-[13px] text-muted">
            <tr>{['Membre', 'Inscrit le', 'Réponses', 'Statut', 'Action'].map((t) => <th key={t} scope="col" className="py-2.5 pr-6 font-medium">{t}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {comptes.map((u) => (
              <tr key={u.id}>
                <td className="py-2.5 pr-6">
                  <p><Link to={`/membres/${u.id}`} className="font-medium hover:text-accent">{u.prenom} {u.nom}</Link>{u.role !== 'User' && <span className="text-muted">, {u.role}</span>}</p>
                  <p className="meta">{u.email}</p>
                </td>
                <td className="py-2.5 pr-6 whitespace-nowrap">{dateFr(u.createdAt)}</td>
                <td className="py-2.5 pr-6">{u.nbreReponses}</td>
                <td className="py-2.5 pr-6">
                  <span className={u.statut === 'ACTIF' ? '' : 'font-semibold text-danger'}>
                    {u.statut === 'ACTIF' ? 'Actif' : 'Suspendu'}
                  </span>
                </td>
                <td className="py-2.5 pr-6">
                  {u.id === moi?.id ? <span className="text-sm text-muted">Votre compte</span> : (
                    <button type="button" className={`action ${u.statut === 'ACTIF' ? 'text-danger' : ''}`} disabled={busy === u.id}
                      aria-label={`${u.statut === 'ACTIF' ? 'Suspendre' : 'Réactiver'} ${u.prenom} ${u.nom}`} onClick={() => basculer(u)}>
                      {u.statut === 'ACTIF' ? 'Suspendre' : 'Réactiver'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Publications({ onChange }: { onChange: () => void }) {
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [succes, setSucces] = useState<string | null>(null)
  const [aSupprimer, setASupprimer] = useState<Probleme | null>(null)
  const { data, error, loading, reload } = useApi<{ problemes: Probleme[]; pagination: Pagination }>(cheminProblemes({ q, page }))

  return (
    <section aria-labelledby="titre-publications" className="space-y-4 px-4 py-5">
      <div>
        <h2 id="titre-publications" className="titre-section">Publications</h2>
        <p className="meta">Pour supprimer une réponse ou un commentaire, ouvrez le problème.</p>
      </div>
      <ChampRecherche type="search" value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Mot-clé" aria-label="Rechercher une publication" />
      {succes && <Alert tone="success">{succes}</Alert>}
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.problemes.length === 0 ? <Vide titre="Aucune publication" />
        : (
          <ul className="divide-y divide-line border-y border-line">
            {data.problemes.map((p) => (
              <li key={p._id} className="flex flex-wrap items-baseline gap-x-8 gap-y-2 py-3">
                <div className="min-w-0 flex-1 basis-60">
                  <Link to={`/problemes/${p._id}`} className="font-medium break-words hover:text-accent">{p.titre}</Link>
                  <p className="text-[13px] text-muted">
                    {p.auteur && typeof p.auteur !== 'string' ? `${p.auteur.prenom} ${p.auteur.nom}` : 'Compte supprimé'}, {dateFr(p.createdAt)}{p.type === 'PROBLEME' && `, ${compter(p.nbReponses, 'réponse')}`}
                  </p>
                </div>
                <Nature probleme={p} />
                <button type="button" className="action text-danger" aria-label={`Supprimer ${p.titre}`} onClick={() => setASupprimer(p)}>
                  Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
      {data && <PaginationListe pagination={data.pagination} onPage={setPage} />}
      {aSupprimer && (
        <ConfirmDialog titre="Supprimer cette publication ?" action="Supprimer définitivement" onClose={() => setASupprimer(null)}
          onConfirm={async () => {
            await modererProbleme(aSupprimer._id)
            setSucces(`« ${aSupprimer.titre} » a été supprimé`)
            setASupprimer(null)
            // Dernière publication de la page : on revient à la page précédente
            if (page > 1 && data?.problemes.length === 1) setPage(page - 1)
            else reload()
            onChange()
          }}>
          <p>« <b className="break-words text-ink">{aSupprimer.titre}</b> », ses réponses et ses commentaires seront supprimés. Cette action est définitive.</p>
        </ConfirmDialog>
      )}
    </section>
  )
}
