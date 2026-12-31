/** Administration (BF09) : chiffres clés, comptes et modération des publications. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { changerRole, changerStatut, CHEMIN_STATS, cheminComptes, modererProbleme } from '../../api/admin'
import { messageErreur } from '../../api/erreurs'
import { cheminProblemes } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import ChampRecherche from '../../components/commun/ChampRecherche'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import { Erreur } from '../../components/commun/etats'
import { Icon, type IconName } from '../../components/Icon'
import PaginationListe from '../../components/commun/PaginationListe'
import Page from '../../components/Page'
import { Nature } from '../../components/problemes/Etat'
import { Alert, Avatar, EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Pagination, Probleme, Role, StatsAdmin, Utilisateur } from '../../types'
import { compter, dateFr } from '../../utils/format'

export default function Administration() {
  const stats = useApi<{ stats: StatsAdmin }>(CHEMIN_STATS)
  useTitre('Administration')
  return (
    <Page large>
      <EnTetePage titre="Administration" action={<Link to="/admin/categories" className="btn"><Icon name="dossier" />Gérer les catégories</Link>}>Comptes, publications et modération.</EnTetePage>
      {stats.error ? <Erreur message={stats.error} onRetry={stats.reload} /> : <Chiffres stats={stats.data?.stats} />}
      <Comptes onChange={stats.reload} />
      <Publications onChange={stats.reload} />
    </Page>
  )
}

function Chiffres({ stats: s }: { stats?: StatsAdmin }) {
  const cartes: { nom: string; icon: IconName; fond: string; valeur?: number; detail?: string }[] = [
    { nom: 'Comptes', icon: 'communautes', fond: 'bg-p-violet', valeur: s?.utilisateurs, detail: s && `${compter(s.helpers, 'Helper')}, ${compter(s.suspendus, 'suspendu')}` },
    { nom: 'Publications', icon: 'liste', fond: 'bg-p-bleu', valeur: s?.problemes, detail: s && `${compter(s.resolus, 'problème')} résolu${s.resolus > 1 ? 's' : ''}` },
    { nom: 'Réponses', icon: 'reponse', fond: 'bg-p-menthe', valeur: s?.reponses },
    { nom: 'Commentaires', icon: 'commentaire', fond: 'bg-p-corail', valeur: s?.commentaires },
  ]
  return (
    <dl className="grid grid-cols-2 gap-4 max-md:gap-px lg:grid-cols-4">
      {cartes.map((c) => (
        <div key={c.nom} className="carte grid grid-cols-[1fr_auto] gap-x-2 p-4">
          <dt className="text-sm font-medium text-ink-2">{c.nom}</dt>
          <dd aria-hidden="true" className={`row-span-2 grid size-10 max-[22.5rem]:hidden place-items-center rounded-lg text-fond ${c.fond}`}><Icon name={c.icon} className="size-5" /></dd>
          <dd className="titre-affiche tabular-nums max-[22.5rem]:col-span-2">{c.valeur?.toLocaleString('fr-FR') ?? '…'}</dd>
          {c.detail && <dd className="meta col-span-2 mt-1">{c.detail}</dd>}
        </div>
      ))}
    </dl>
  )
}

/** Attente, erreur ou liste vide, à l'intérieur d'une carte. */
function Suivi({ loading, error, onRetry, vide }: { loading: boolean; error?: string; onRetry: () => void; vide: string }) {
  if (loading) return <div role="status" className="space-y-3 py-2"><span className="sr-only">Chargement…</span>{[1, 2, 3, 4].map((i) => <div key={i} aria-hidden="true" className="h-10 rounded-lg bg-surface-2 motion-safe:animate-pulse" />)}</div>
  if (error) return <div className="space-y-3"><Alert>{error}</Alert><button type="button" className="btn" onClick={onRetry}>Réessayer</button></div>
  return <p className="py-6 text-center text-ink-2">{vide}</p>
}

function Comptes({ onChange }: { onChange: () => void }) {
  const [q, setQ] = useState('')
  const [statut, setStatut] = useState('')
  const { data, error, loading, reload } = useApi<{ utilisateurs: Utilisateur[]; total: number }>(cheminComptes(q, statut))
  return (
    <section aria-labelledby="titre-comptes" className="carte space-y-4 p-4 sm:p-5">
      <h2 id="titre-comptes" className="titre-section">Comptes</h2>
      <div className="flex flex-wrap gap-3">
        <div className="min-w-0 flex-1 basis-60 max-md:basis-full">
          <ChampRecherche type="search" value={q} onChange={setQ} placeholder="Nom ou e-mail" aria-label="Rechercher un compte" />
        </div>
        <select className="input w-auto max-md:w-full" value={statut} onChange={(e) => setStatut(e.target.value)} aria-label="Filtrer par statut">
          <option value="">Tous les statuts</option>
          <option value="ACTIF">Actifs</option>
          <option value="SUSPENDU">Suspendus</option>
        </select>
      </div>
      {!data?.utilisateurs.length ? <Suivi loading={loading} error={error} onRetry={reload} vide="Aucun compte trouvé" />
        : (
          <>
            <TableComptes initial={data.utilisateurs} onChange={onChange} />
            {data.total > data.utilisateurs.length && <p className="text-meta text-muted">{data.utilisateurs.length} comptes affichés sur {data.total}. Précisez la recherche pour voir les autres.</p>}
          </>
        )}
    </section>
  )
}

const ROLES: Record<Role, string> = { User: 'Membre', Helper: 'Helper', Admin: 'Administrateur' }
const DROITS: Record<Role, string> = {
  User: 'Ce compte peut publier et commenter, mais plus répondre aux problèmes.',
  Helper: 'Ce compte peut répondre aux problèmes et publier la solution des salons.',
  Admin: 'Ce compte peut modérer tout le site et gérer les autres comptes.',
}

function TableComptes({ initial, onChange }: { initial: Utilisateur[]; onChange: () => void }) {
  const { user: moi } = useAuth()
  const [comptes, setComptes] = useState(initial)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [role, setRole] = useState<{ compte: Utilisateur; vers: Role } | null>(null)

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
      {/* Sur téléphone, chaque compte devient un bloc : aucune colonne à faire défiler */}
      <table className="w-full text-left text-sm max-md:block">
        <thead className="border-b border-line text-meta text-muted max-md:hidden">
          <tr>{['Membre', 'Rôle', 'Inscrit le', 'Réponses', 'Statut', 'Action'].map((t) => <th key={t} scope="col" className="py-2 pr-4 font-medium last:pr-0 last:text-right">{t}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-line max-md:block">
          {comptes.map((u) => (
            <tr key={u.id} className="max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-x-4 max-md:gap-y-2 max-md:py-3">
              <td className="max-md:w-full md:py-2.5 md:pr-4">
                <span className="flex items-center gap-3">
                  <Avatar user={u} enLigne={u.enLigne} />
                  <span className="min-w-0"><Link to={`/membres/${u.id}`} className="font-medium hover:text-accent">{u.prenom} {u.nom}</Link><span className="meta block break-all">{u.email}</span></span>
                </span>
              </td>
              <td className="md:py-2.5 md:pr-4">
                {u.id === moi?.id ? ROLES[u.role] : (
                  <select className="input w-auto py-1.5 text-sm" aria-label={`Rôle de ${u.prenom} ${u.nom}`} value={u.role} onChange={(e) => setRole({ compte: u, vers: e.target.value as Role })}>
                    {Object.entries(ROLES).map(([valeur, label]) => <option key={valeur} value={valeur}>{label}</option>)}
                  </select>
                )}
              </td>
              <td className="whitespace-nowrap text-ink-2 max-md:hidden md:py-2.5 md:pr-4">{dateFr(u.createdAt)}</td>
              <td className="tabular-nums max-md:hidden md:py-2.5 md:pr-4">{u.nbreReponses}</td>
              <td className="md:py-2.5 md:pr-4">
                <span className={`inline-flex items-center gap-1.5 ${u.statut === 'ACTIF' ? 'text-ink-2' : 'font-semibold text-danger'}`}>
                  <Icon name={u.statut === 'ACTIF' ? 'check' : 'x'} className="size-4" />{u.statut === 'ACTIF' ? 'Actif' : 'Suspendu'}
                </span>
              </td>
              <td className="max-md:ml-auto md:py-2.5 md:text-right">
                {u.id === moi?.id ? <span className="text-sm text-muted">Votre compte</span> : (
                  <button type="button" className={`btn btn-petit max-md:min-h-11 ${u.statut === 'ACTIF' ? 'text-danger' : ''}`} disabled={busy === u.id}
                    aria-label={`${u.statut === 'ACTIF' ? 'Suspendre' : 'Réactiver'} ${u.prenom} ${u.nom}`} onClick={() => basculer(u)}>
                    {u.statut === 'ACTIF' ? 'Suspendre' : 'Réactiver'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {role && (
        <ConfirmDialog titre="Changer le rôle ?" action="Changer le rôle" neutre onClose={() => setRole(null)}
          onConfirm={async () => {
            const { user } = await changerRole(role.compte.id, role.vers)
            setComptes((l) => l.map((x) => (x.id === user.id ? user : x)))
            setRole(null)
            onChange()
          }}>
          <p><b className="text-ink">{role.compte.prenom} {role.compte.nom}</b> passe de {ROLES[role.compte.role]} à {ROLES[role.vers]}. {DROITS[role.vers]}</p>
        </ConfirmDialog>
      )}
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
    <section aria-labelledby="titre-publications" className="carte space-y-4 p-4 sm:p-5">
      <div>
        <h2 id="titre-publications" className="titre-section">Publications</h2>
        <p className="meta">Pour supprimer une réponse ou un commentaire, ouvrez le problème.</p>
      </div>
      <ChampRecherche type="search" value={q} onChange={(v) => { setQ(v); setPage(1) }} placeholder="Mot-clé" aria-label="Rechercher une publication" />
      {succes && <Alert tone="success">{succes}</Alert>}
      {!data?.problemes.length ? <Suivi loading={loading} error={error} onRetry={reload} vide="Aucune publication" />
        : (
          <ul className="divide-y divide-line">
            {data.problemes.map((p) => (
              <li key={p._id} className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3">
                <div className="min-w-0 flex-1 basis-60">
                  <Link to={`/problemes/${p._id}`} className="font-medium break-words hover:text-accent">{p.titre}</Link>
                  <p className="text-meta text-muted">
                    {p.auteur && typeof p.auteur !== 'string' ? `${p.auteur.prenom} ${p.auteur.nom}` : 'Compte supprimé'}, {dateFr(p.createdAt)}{p.type === 'PROBLEME' && `, ${compter(p.nbReponses, 'réponse')}`}
                  </p>
                </div>
                <Nature probleme={p} />
                <button type="button" className="btn btn-petit text-danger max-md:ml-auto max-md:min-h-11" aria-label={`Supprimer ${p.titre}`} onClick={() => setASupprimer(p)}>
                  <Icon name="corbeille" className="size-4" />Supprimer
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
