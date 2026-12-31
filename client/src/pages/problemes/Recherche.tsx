import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cheminRecherche } from '../../api/social'
import { useAuth } from '../../auth/AuthContext'
import BoutonSuivre from '../../components/BoutonSuivre'
import SelectCategorie from '../../components/categories/SelectCategorie'
import ChampRecherche from '../../components/commun/ChampRecherche'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import Page from '../../components/Page'
import ListeProblemes from '../../components/problemes/ListeProblemes'
import ResultatsGlobaux from '../../components/ResultatsGlobaux'
import { Field } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useFiltres } from '../../hooks/useFiltres'
import { useTitre } from '../../hooks/useTitre'
import type { ResultatsRecherche } from '../../types'
import { STATUTS, TYPES } from '../../utils/problemes'

const VUES = [{ value: 'tout', label: 'Tout' }, { value: 'publications', label: 'Publications' }, { value: 'solutions', label: 'Solutions' }, { value: 'technologies', label: 'Technologies' }, { value: 'membres', label: 'Membres' }]

export default function Recherche() {
  const { filtres, filtrer, changer, allerPage, reinitialiser } = useFiltres()
  const { q, statut, categorie, tag, type } = filtres
  const criteres = Boolean(statut || categorie || tag || type)
  // Un tag ou un filtre ne concerne que les publications
  const vue = filtres.vue || (criteres || !q ? 'publications' : 'tout')
  const publications = vue === 'publications'
  useTitre(q || tag || 'Recherche')

  return (
    <Page aside={publications && (
      <section aria-label="Critères de recherche" className="space-y-4">
        <Criteres filtres={filtres} filtrer={filtrer} changer={changer} />
        {(criteres || q) && <button type="button" className="action" onClick={reinitialiser}>Effacer les critères</button>}
      </section>
    )}>
      <h1 className="sr-only">Recherche</h1>
      <div className="px-4 pt-4 pb-2"><ChampRecherche type="search" aria-label="Mot-clé" value={q} onChange={(v) => filtrer('q', v)} placeholder="Message d'erreur, technologie, membre" /></div>
      <div role="group" aria-label="Type de résultat" className="onglets">
        {VUES.map((v) => <button key={v.value} type="button" className="onglet" aria-pressed={vue === v.value} onClick={() => changer({ vue: v.value })}>{v.label}</button>)}
      </div>
      {publications ? (
        <>
          <details className="border-b border-line px-4 py-2.5 xl:hidden"><summary className="text-sm font-medium">Critères{criteres && ' actifs'}</summary><div className="grid gap-4 py-3 sm:grid-cols-2"><Criteres filtres={filtres} filtrer={filtrer} changer={changer} /></div></details>
          {tag && <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3"><p className="titre-section">Publications sur <span className="font-mono text-[14px]">{tag}</span></p><BoutonSuivre technologie={tag} nom={tag} /></div>}
          <ListeProblemes filtres={{ q, statut, categorie, tag, type, page: filtres.page }} onPage={allerPage} vide={criteres || q ? 'Aucun résultat pour ces critères' : 'Rien n’a encore été publié'}
            aide={(criteres || q) && <>Essayez un mot du message d'erreur, ou <Link to="/problemes/nouveau" className="lien">publiez votre problème</Link>.</>} />
        </>
      ) : q ? <Globaux q={q} vue={vue} /> : <Vide titre="Que cherchez-vous ?">Tapez un message d'erreur, une technologie ou le nom d'un membre.</Vide>}
    </Page>
  )
}

type Filtres = ReturnType<typeof useFiltres>

function Criteres({ filtres, filtrer, changer }: Pick<Filtres, 'filtres' | 'filtrer' | 'changer'>): ReactNode {
  return (
    <>
      <Field label="Nature">
        {/* L'état ne concerne que les problèmes */}
        <select className="input" value={filtres.type} onChange={(e) => changer({ type: e.target.value, ...(e.target.value !== 'PROBLEME' && { statut: '' }) })}>
          <option value="">Toutes</option>
          {TYPES.map((t) => <option key={t.value} value={t.value}>{t.pluriel}</option>)}
        </select>
      </Field>
      <Field label="État du problème">
        <select className="input" value={filtres.statut} disabled={Boolean(filtres.type) && filtres.type !== 'PROBLEME'} onChange={(e) => filtrer('statut', e.target.value)}>
          <option value="">Tous</option>
          {STATUTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </Field>
      <SelectCategorie value={filtres.categorie} onChange={(v) => filtrer('categorie', v)} vide="Toutes" />
      <Field label="Technologie"><ChampRecherche value={filtres.tag} onChange={(v) => filtrer('tag', v)} placeholder="Ex. : dns" /></Field>
    </>
  )
}

function Globaux({ q, vue }: { q: string; vue: string }) {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<ResultatsRecherche>(cheminRecherche(q))
  if (loading) return <Chargement />
  if (error || !data) return <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
  if (vue === 'membres' && !user) return <Vide titre="Les profils sont réservés aux membres"><Link to="/connexion" state={{ from: `/recherche?q=${q}&vue=membres` }} className="lien">Se connecter</Link></Vide>
  const garder = <K extends keyof ResultatsRecherche>(cle: K) => (vue === 'tout' || vue === cle ? data[cle] : [] as unknown as ResultatsRecherche[K])
  return <div className="px-2 py-4"><ResultatsGlobaux max={10} data={{ publications: garder('publications'), solutions: garder('solutions'), technologies: garder('technologies'), membres: garder('membres') }} /></div>
}
