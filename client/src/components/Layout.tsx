/** Cadre de l'application : barre du haut, navigation à gauche, page au centre. Les liens sont dans cadre/liens.ts. */
import { useCallback, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { CHEMIN_SALONS } from '../api/salons'
import { CHEMIN_COMMUNAUTES } from '../api/social'
import { useAuth } from '../auth/AuthContext'
import { useApi } from '../hooks/useApi'
import type { Communaute, Salon } from '../types'
import BarreHaut from './cadre/BarreHaut'
import BarreMobile from './cadre/BarreMobile'
import { useDefilement } from './cadre/defilement'
import Laterale from './cadre/Laterale'
import { pleinEcran, sansBarreBas } from './cadre/mobile'
import Raccourcis from './cadre/Raccourcis'
import { useRaccourcis } from './cadre/touches'
import RevenirEnHaut from './cadre/RevenirEnHaut'
import Volet from './cadre/Volet'
import { Symbole } from './ui'

export default function Layout() {
  const { loading } = useAuth()
  const lecture = new URLSearchParams(useLocation().search).get('lecture') === '1'
  if (loading) return <p role="status" className="grid min-h-dvh place-items-center"><Symbole className="size-14 motion-safe:animate-pulse" /><span className="sr-only">Chargement…</span></p>
  if (lecture) return <main id="contenu" className="px-5 py-8"><Outlet /></main>
  return <Cadre />
}

function Cadre() {
  const [volet, setVolet] = useState(false)
  const [aide, setAide] = useState(false)
  const salons = useApi<{ salons: Salon[] }>(CHEMIN_SALONS, 60_000).data?.salons.length ?? 0
  const communautes = useApi<{ communautes: Communaute[] }>(CHEMIN_COMMUNAUTES).data?.communautes ?? []
  const ouvrirAide = useCallback(() => setAide(true), [])
  useRaccourcis(ouvrirAide)
  useDefilement()
  const { pathname } = useLocation()
  const plein = pleinEcran(pathname)
  const navigation = <Laterale communautes={communautes} salons={salons} />

  return (
    <>
      <a href="#contenu" className="btn btn-plein sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50">Aller au contenu</a>
      <BarreHaut salons={salons} onMenu={() => setVolet(true)} onRaccourcis={ouvrirAide} />
      <div className={`mx-auto max-w-[96rem] lg:grid lg:grid-cols-[17rem_minmax(0,1fr)] ${plein ? 'md:pt-14' : 'pt-[calc(3.5rem+env(safe-area-inset-top))] md:pt-14'}`}>
        <div className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto px-2 py-4 [scrollbar-width:thin] lg:block">{navigation}</div>
        <main id="contenu" tabIndex={-1} className={`min-w-0 outline-none md:pb-0 ${plein ? '' : 'pb-[calc(4rem+env(safe-area-inset-bottom))]'}`}><Outlet /></main>
      </div>
      {!sansBarreBas(pathname) && <BarreMobile salons={salons} />}
      <RevenirEnHaut />
      {volet && <Volet onClose={() => setVolet(false)}>{navigation}</Volet>}
      {aide && <Raccourcis onClose={() => setAide(false)} />}
    </>
  )
}
