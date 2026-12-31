/** L'index des connaissances : chaque technologie renvoie à ce qui est déjà documenté, et peut être suivie. */
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CHEMIN_TECHNOLOGIES } from '../../api/problemes'
import BoutonSuivre from '../../components/BoutonSuivre'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import { EnTetePage } from '../../components/ui'
import { useApi } from '../../hooks/useApi'
import { useTitre } from '../../hooks/useTitre'
import type { Technologie } from '../../types'
import { compter, normaliser } from '../../utils/format'

const initiale = (nom: string) => { const c = normaliser(nom)[0]?.toUpperCase() ?? '#'; return /[A-Z]/.test(c) ? c : '#' }

export default function Technologies() {
  const { data, error, loading, reload } = useApi<{ technologies: Technologie[] }>(CHEMIN_TECHNOLOGIES)
  const [filtre, setFiltre] = useState('')
  useTitre('Technologies')

  const visibles = (data?.technologies ?? []).filter((t) => normaliser(t.nom).includes(normaliser(filtre)))
  const lettres = new Map<string, Technologie[]>()
  for (const t of visibles) lettres.set(initiale(t.nom), [...(lettres.get(initiale(t.nom)) ?? []), t])
  const groupes = [...lettres].sort(([a], [b]) => a.localeCompare(b))

  return (
    <div className="min-h-screen border-line lg:border-r">
      <EnTetePage titre="Technologies" action={
        <input type="search" className="input sm:w-60" aria-label="Filtrer l'index" placeholder="Filtrer, ex. : dns" value={filtre} onChange={(e) => setFiltre(e.target.value)} />
      }>Suivez un sujet pour le retrouver dans « Pour vous ». Chaque entrée renvoie aux problèmes résolus et aux articles.</EnTetePage>
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : data.technologies.length === 0 ? <Vide titre="L'index est vide">Il se construit à partir des tags ajoutés aux publications.</Vide>
        : groupes.length === 0 ? <Vide titre={`Aucune technologie ne contient « ${filtre} »`} />
        : (
          <>
            <nav aria-label="Lettres" className="flex flex-wrap gap-x-1 border-b border-line px-3 py-1.5">
              {groupes.map(([l]) => <a key={l} href={`#lettre-${l === '#' ? 'autres' : l}`} className="geste font-medium">{l}</a>)}
            </nav>
            <div className="gap-x-10 px-4 lg:columns-2">
              {groupes.map(([l, technologies]) => (
                <section key={l} id={`lettre-${l === '#' ? 'autres' : l}`} className="scroll-mt-16 pt-4">
                  <h2 className="text-[13px] font-semibold text-muted">{l}</h2>
                  <dl>
                    {technologies.map((t) => (
                      <div key={t.nom} className="break-inside-avoid border-b border-line py-2.5">
                        <dt className="flex items-center gap-3">
                          <Link to={`/recherche?tag=${encodeURIComponent(t.nom)}`} className="min-w-0 truncate font-mono text-[13.5px] font-medium hover:text-accent">{t.nom}</Link>
                          <span className="meta mr-auto whitespace-nowrap">{compter(t.total, 'publication')}</span>
                          <BoutonSuivre technologie={t.nom} nom={t.nom} />
                        </dt>
                        {t.entrees.map((e) => <dd key={e._id} className="mt-1 text-sm leading-snug text-ink-2"><Link to={`/problemes/${e._id}`} className="hover:text-accent">{e.titre}</Link></dd>)}
                        {t.documentes > t.entrees.length && <dd className="mt-1"><Link to={`/recherche?tag=${encodeURIComponent(t.nom)}`} className="lien text-[13px]">{t.documentes - t.entrees.length} de plus</Link></dd>}
                      </div>
                    ))}
                  </dl>
                </section>
              ))}
            </div>
          </>
        )}
    </div>
  )
}
