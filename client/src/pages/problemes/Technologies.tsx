/** L'index des connaissances : chaque technologie renvoie à ce qui est déjà documenté, et peut être suivie. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_TECHNOLOGIES } from '../../api/problemes'
import { useAuth } from '../../auth/AuthContext'
import BoutonSuivre from '../../components/BoutonSuivre'
import { ChampLoupe } from '../../components/commun/ChampRecherche'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { Icon } from '../../components/Icon'
import Page from '../../components/Page'
import { GlypheTechno } from '../../components/Pictos'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Technologie } from '../../types'
import { compter, normaliser } from '../../utils/format'

const initiale = (nom: string) => { const c = normaliser(nom)[0]?.toUpperCase() ?? '#'; return /[A-Z]/.test(c) ? c : '#' }
const VUES = [{ cle: 'alphabet', label: 'De A à Z' }, { cle: 'actives', label: 'Les plus citées' }, { cle: 'suivies', label: 'Suivies' }] as const

export default function Technologies() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useApi<{ technologies: Technologie[] }>(CHEMIN_TECHNOLOGIES)
  const [filtre, setFiltre] = useState('')
  const [vue, setVue] = useState<(typeof VUES)[number]['cle']>('alphabet')
  useTitre('Technologies')

  const suivies = new Set(user?.interets.map(normaliser))
  const visibles = (data?.technologies ?? [])
    .filter((t) => normaliser(t.nom).includes(normaliser(filtre)) && (vue !== 'suivies' || suivies.has(normaliser(t.nom))))
    .sort((a, b) => (vue === 'actives' && b.total - a.total) || initiale(a.nom).localeCompare(initiale(b.nom)) || a.nom.localeCompare(b.nom, 'fr'))
  // La première carte de chaque lettre porte l'ancre
  const lettres = new Map<string, string>()
  if (vue === 'alphabet') for (const t of visibles) if (!lettres.has(initiale(t.nom))) lettres.set(initiale(t.nom), t.nom)

  return (
    <Page large>
      <EnTetePage titre="Technologies" picto="technologies" action={
        <ChampLoupe type="search" className="w-full sm:w-64" aria-label="Filtrer l'index" placeholder="Filtrer, ex. : dns" value={filtre} onChange={setFiltre} />
      }>Les problèmes résolus et les articles, classés par sujet. Suivez ceux qui vous intéressent.</EnTetePage>
      {loading ? <Chargement grille />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.technologies.length === 0 ? <Vide titre="L'index est vide" illustration="recherche">Il se construit à partir des tags ajoutés aux publications.</Vide>
        : (
          <>
            <div className="carte flex flex-wrap items-center justify-between gap-x-4">
              <div role="group" aria-label="Classer" className="onglets border-0">
                {VUES.filter((v) => user || v.cle !== 'suivies').map((v) => <button key={v.cle} type="button" className="onglet py-3" aria-pressed={vue === v.cle} onClick={() => setVue(v.cle)}>{v.label}</button>)}
              </div>
              {lettres.size > 1 && (
                <nav aria-label="Lettres" className="flex max-w-full overflow-x-auto px-2 py-1 [scrollbar-width:none]">
                  {[...lettres.keys()].map((l) => <a key={l} href={`#lettre-${l === '#' ? 'autres' : l}`} className="grid h-11 min-w-11 place-items-center rounded-md md:h-8 md:min-w-7 text-meta font-semibold text-muted transition-colors hover:bg-accent-fond hover:text-accent">{l}</a>)}
                </nav>
              )}
            </div>
            {visibles.length === 0 ? <Vide titre={filtre ? `Aucune technologie ne contient « ${filtre} »` : 'Vous ne suivez encore aucune technologie'} illustration="recherche" /> : (
              <ul className="-mb-4 max-md:-mb-2 gap-4 sm:columns-2 xl:columns-3">
                {visibles.map((t) => {
                  const l = initiale(t.nom)
                  return <Carte key={t.nom} technologie={t} id={lettres.get(l) === t.nom ? `lettre-${l === '#' ? 'autres' : l}` : undefined} />
                })}
              </ul>
            )}
          </>
        )}
    </Page>
  )
}

function Carte({ technologie: t, id }: { technologie: Technologie; id?: string }) {
  const lien = `/recherche?tag=${encodeURIComponent(t.nom)}`
  return (
    <li id={id} className="carte mb-4 max-md:mb-2 break-inside-avoid scroll-mt-20 p-4 transition-shadow duration-200 target:ring-2 target:ring-accent-plein hover:shadow-menu">
      <div className="flex items-center gap-3">
        <GlypheTechno nom={t.nom} className="size-11" />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-mono text-sm leading-5 font-semibold"><Link to={lien} title={t.nom} className="hover:text-accent">{t.nom}</Link></h2>
          <p className="meta">{compter(t.total, 'publication')}</p>
        </div>
        <BoutonSuivre technologie={t.nom} nom={t.nom} />
      </div>
      {t.entrees.length > 0 && (
        <ul className="mt-3 space-y-0.5 border-t border-line pt-2.5">
          {t.entrees.map((e) => (
            <li key={e._id}>
              <Link to={`/problemes/${e._id}`} className="-mx-2 flex gap-2.5 rounded-lg px-2 py-1.5 text-sm leading-snug text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink">
                <Icon name={e.type === 'ARTICLE' ? 'article' : 'check'} className={`mt-px size-4 ${e.type === 'ARTICLE' ? 'text-muted' : 'text-ok'}`} /><span className="line-clamp-2 min-w-0 break-words">{e.titre}</span>
              </Link>
            </li>
          ))}
          {t.documentes > t.entrees.length && <li className="pt-1"><Link to={lien} className="lien text-meta">{t.documentes - t.entrees.length} de plus</Link></li>}
        </ul>
      )}
    </li>
  )
}
