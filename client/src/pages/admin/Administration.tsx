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
import { Icon } from '../../components/Icon'
import { StatutBadge } from '../../components/problemes/Badges'
import { Alert, Avatar, RoleBadge } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import type { Pagination, Probleme, StatsAdmin, Utilisateur } from '../../types'
import { compter, dateFr } from '../../utils/format'

export default function Administration() {
  const stats = useApi<{ stats: StatsAdmin }>(CHEMIN_STATS)
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="text-[26px] font-extrabold tracking-tight">Administration</h1>
        <p className="text-muted">Gérer les comptes et surveiller les publications.</p>
      </header>
      {stats.error ? <Erreur message={stats.error} onRetry={stats.reload} /> : <Chiffres stats={stats.data?.stats} />}
      <Comptes onChange={stats.reload} />
      <Publications onChange={stats.reload} />
    </div>
  )
}

function Chiffres({ stats: s }: { stats?: StatsAdmin }) {
  const cartes = [
    { nom: 'Comptes', valeur: s?.utilisateurs, detail: s && `${compter(s.helpers, 'Helper')}, ${compter(s.suspendus, 'suspendu')}` },
    { nom: 'Problèmes', valeur: s?.problemes, detail: s && compter(s.resolus, 'résolu') },
    { nom: 'Réponses', valeur: s?.reponses },
    { nom: 'Commentaires', valeur: s?.commentaires },
  ]
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cartes.map((c) => (
        <div key={c.nom} className="card p-4">
          <dt className="text-xs font-semibold text-muted">{c.nom}</dt>
          <dd className="mt-1 text-[26px] font-extrabold tracking-tight">{c.valeur ?? '…'}</dd>
          <dd className="min-h-4 text-xs text-muted">{c.detail}</dd>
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
    <section aria-labelledby="titre-comptes" className="space-y-4">
      <h2 id="titre-comptes" className="text-[19px] font-extrabold tracking-tight">Comptes</h2>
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
            {data.total > data.utilisateurs.length && <p className="text-xs text-muted">{data.utilisateurs.length} comptes affichés sur {data.total}. Précisez la recherche pour voir les autres.</p>}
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
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left">
          <thead className="border-b border-line text-xs text-muted">
            <tr>{['Membre', 'Inscrit le', 'Réponses', 'Statut', 'Action'].map((t) => <th key={t} scope="col" className="px-4 py-3 font-semibold">{t}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-line">
            {comptes.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar user={u} />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-bold">{u.prenom} {u.nom}<RoleBadge role={u.role} /></p>
                      <p className="text-xs text-muted">{u.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 whitespace-nowrap">{dateFr(u.createdAt)}</td>
                <td className="px-4 py-3">{u.nbreReponses}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-md px-2 py-0.5 text-[11.5px] font-bold ${u.statut === 'ACTIF' ? 'bg-green-bg text-[#0E6B47]' : 'bg-coral-bg text-[#A8301A]'}`}>
                    {u.statut === 'ACTIF' ? 'Actif' : 'Suspendu'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  {u.id === moi?.id ? <span className="text-xs text-muted">Votre compte</span> : (
                    <button type="button" className={`btn py-1.5 ${u.statut === 'ACTIF' ? 'text-[#C2361A] hover:border-[#C2361A]' : ''}`} disabled={busy === u.id}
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
    <section aria-labelledby="titre-publications" className="space-y-4">
      <div>
        <h2 id="titre-publications" className="text-[19px] font-extrabold tracking-tight">Publications</h2>
        <p className="text-muted">Pour supprimer une réponse ou un commentaire, ouvrez le problème.</p>
      </div>
      <ChampRecherche type="search" value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Mot-clé" aria-label="Rechercher une publication" />
      {succes && <Alert tone="success">{succes}</Alert>}
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.problemes.length === 0 ? <Vide titre="Aucune publication" />
        : (
          <ul className="card divide-y divide-line">
            {data.problemes.map((p) => (
              <li key={p._id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1 basis-60">
                  <Link to={`/problemes/${p._id}`} className="font-bold break-words hover:underline">{p.titre}</Link>
                  <p className="text-xs text-muted">
                    {p.auteur && typeof p.auteur !== 'string' ? `${p.auteur.prenom} ${p.auteur.nom}` : 'Compte supprimé'} · {dateFr(p.createdAt)} · {compter(p.nbReponses, 'réponse')}
                  </p>
                </div>
                <StatutBadge statut={p.statut} />
                <button type="button" className="btn py-1.5 text-[#C2361A] hover:border-[#C2361A]" aria-label={`Supprimer ${p.titre}`} onClick={() => setASupprimer(p)}>
                  <Icon name="trash" className="size-4" />Supprimer
                </button>
              </li>
            ))}
          </ul>
        )}
      {data && data.pagination.pages > 1 && (
        <nav aria-label="Pages des publications" className="flex items-center justify-center gap-3">
          <button type="button" className="btn" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
          <span className="text-muted">Page {page} sur {data.pagination.pages}</span>
          <button type="button" className="btn" disabled={page >= data.pagination.pages} onClick={() => setPage(page + 1)}>Suivant</button>
        </nav>
      )}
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
          <p>« <b className="break-words text-text">{aSupprimer.titre}</b> », ses réponses et ses commentaires seront supprimés. Cette action est définitive.</p>
        </ConfirmDialog>
      )}
    </section>
  )
}
