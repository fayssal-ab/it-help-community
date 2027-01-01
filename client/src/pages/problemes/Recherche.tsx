import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cheminRecherche } from '../../api/social'
import { useAuth } from '../../auth/AuthContext'
import BoutonSuivre from '../../components/BoutonSuivre'
import SelectCategorie from '../../components/categories/SelectCategorie'
import ChampRecherche from '../../components/commun/ChampRecherche'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import Feuille from '../../components/commun/Feuille'
import { Icon } from '../../components/Icon'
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
  const [feuille, setFeuille] = useState(false)

  return (
    <Page aside={!publications ? <></> : (
      <section aria-label="Critères de recherche" className="carte space-y-4 p-4">
        <h2 className="titre-section">Critères</h2>
        <Criteres filtres={filtres} filtrer={filtrer} changer={changer} />
        {(criteres || q) && <button type="button" className="action" onClick={reinitialiser}>Effacer les critères</button>}
      </section>
    )}>
      <h1 className="sr-only">Recherche</h1>
      {feuille && (
        <Feuille titre="Critères" onClose={() => setFeuille(false)} pied={<>
          <button type="button" className="btn flex-1" disabled={!criteres && !q} onClick={reinitialiser}>Effacer</button>
          <button type="button" className="btn btn-plein flex-1" onClick={() => setFeuille(false)}>Voir les résultats</button>
        </>}>
          <div className="grid gap-4 px-2 pt-1"><Criteres filtres={filtres} filtrer={filtrer} changer={changer} /></div>
        </Feuille>
      )}
      <div className="carte">
        <div className="flex items-center gap-1 p-4 pb-2 max-md:px-3 max-md:pt-3 max-md:pb-1 [&>span]:min-w-0 [&>span]:flex-1"><ChampRecherche type="search" aria-label="Mot-clé" value={q} onChange={(v) => filtrer('q', v)} placeholder="Message d'erreur, technologie, membre" />
          {publications && <button type="button" className="geste justify-center md:hidden" aria-label={criteres ? 'Critères, actifs' : 'Critères'} aria-haspopup="dialog" onClick={() => setFeuille(true)}><span className="relative"><Icon name="filtre" className="size-6" />{criteres && <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-accent-plein ring-2 ring-fond" />}</span></button>}
        </div>
        <div role="group" aria-label="Type de résultat" className="onglets !border-b-0">
          {VUES.map((v) => <button key={v.value} type="button" className="onglet" aria-pressed={vue === v.value} onClick={() => changer({ vue: v.value })}>{v.label}</button>)}
        </div>
      </div>
      {publications ? (
        <>
          <details className="carte px-4 py-3 max-md:hidden xl:hidden"><summary className="text-sm font-medium">Critères{criteres && ' actifs'}</summary><div className="grid gap-4 py-3 sm:grid-cols-2"><Criteres filtres={filtres} filtrer={filtrer} changer={changer} /></div></details>
          {tag && <div className="flex items-center justify-between gap-3 carte px-4 py-3"><p className="titre-section">Publications sur <span className="font-mono text-sm">{tag}</span></p><BoutonSuivre technologie={tag} nom={tag} /></div>}
          <ListeProblemes filtres={{ q, statut, categorie, tag, type, page: filtres.page }} onPage={allerPage} vide={criteres || q ? 'Aucun résultat pour ces critères' : 'Rien n’a encore été publié'}
            aide={(criteres || q) && <>Essayez un mot du message d'erreur, ou <Link to="/problemes/nouveau" className="lien">publiez votre problème</Link>.</>} />
        </>
      ) : q ? <Globaux q={q} vue={vue} /> : <Vide illustration="recherche" titre="Que cherchez-vous ?">Tapez un message d'erreur, une technologie ou le nom d'un membre.</Vide>}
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
  const resultats = { publications: garder('publications'), solutions: garder('solutions'), technologies: garder('technologies'), membres: garder('membres') }
  if (Object.values(resultats).every((liste) => !liste.length)) return <Vide illustration="recherche" titre="Aucun résultat">Essayez un seul mot du message d'erreur, ou <Link to="/problemes/nouveau" className="lien">publiez votre problème</Link>.</Vide>
  return <ResultatsGlobaux cartes max={10} q={q} data={resultats} />
}
