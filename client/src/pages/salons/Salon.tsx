/** Un salon d'aide : la question, l'échange en direct et la solution écrite en commun. */
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { messageErreur } from '../../api/erreurs'
import { auteurId } from '../../api/problemes'
import { fermerSalon, quitterSalon, rejoindreSalon } from '../../api/salons'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur } from '../../components/commun/etats'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import MenuDeroulant from '../../components/cadre/MenuDeroulant'
import { Icon } from '../../components/Icon'
import Page from '../../components/Page'
import { GlypheTechno } from '../../components/Pictos'
import Echanges from '../../components/salons/Echanges'
import Presents from '../../components/salons/Presents'
import Solution from '../../components/salons/Solution'
import { Alert, Avatar } from '../../components/ui'
import { useSalon } from '../../hooks/useSalon'
import { useTitre } from '../../hooks/useTitre'
import type { Probleme, Salon as DonneesSalon } from '../../types'
import { compter } from '../../utils/format'

const FERMETURES = {
  PUBLIE: 'La solution a été publiée. Ce salon reste lisible.',
  RESOLU: 'Le problème est résolu. Ce salon reste lisible.',
  MANUEL: 'Ce salon a été fermé. Son contenu reste lisible.',
  INACTIF: "Ce salon s'est fermé après 24 heures sans activité. Son contenu reste lisible.",
}

export default function Salon() {
  const { id = '' } = useParams()
  return <Contenu key={id} id={id} />
}

function Contenu({ id }: { id: string }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { salon, messages, error, relire, setSalon } = useSalon(id)
  const [vue, setVue] = useState<'echanges' | 'solution' | 'presents'>('echanges')
  const [brouillon, setBrouillon] = useState<string | null>(null)
  const [fermeture, setFermeture] = useState(false)
  const [echec, setEchec] = useState<string | null>(null)
  useTitre(salon ? `Salon : ${salon.probleme.titre}` : "Salon d'aide")

  if (!salon) return <Page><div className="flex min-h-11 items-center px-1 pt-[env(safe-area-inset-top)] md:hidden"><Retour /><p className="titre-section">Salon d'aide</p></div>{error ? <Erreur message={error} onRetry={relire} /> : <Chargement />}</Page>

  const ouvert = salon.statut === 'OUVERT'
  const participe = salon.participants.some((p) => p.user._id === user?.id)
  const peutFermer = user && (salon.hote?._id === user.id || auteurId(salon.probleme as Probleme) === user.id || user.role === 'Admin')
  const presents = salon.participants.filter((p) => p.present).length

  async function agir(action: () => Promise<unknown>) {
    setEchec(null)
    try {
      await action()
      await relire()
    } catch (err) {
      setEchec(messageErreur(err))
    }
  }

  const entrer = () => agir(() => rejoindreSalon(id))
  /** Le code proposé dans l'échange rejoint la solution, à la suite de ce qui est déjà écrit. */
  function ajouter(code: string, langage: string) {
    const bloc = `\`\`\`${langage === 'texte' ? '' : langage}\n${code}\n\`\`\`\n`
    setBrouillon((b) => { const base = (b ?? salon!.document.contenu).trimEnd(); return `${base ? `${base}\n\n` : ''}${bloc}` })
    setVue('solution')
  }

  return (
    <div className="mx-auto flex h-dvh max-w-[84rem] flex-col md:gap-3 md:p-3 md:h-[calc(100dvh-3.5rem)] xl:gap-4 xl:p-4">
      <header className="carte shrink-0 px-4 py-3 max-md:px-1 max-md:pt-[calc(.375rem+env(safe-area-inset-top))] max-md:pb-1.5 max-md:shadow-none max-md:[&>:not(:first-child)]:mx-3">
        <div className="flex items-start gap-3 max-md:items-center max-md:gap-1">
          <Retour />
          <GlypheTechno nom={salon.probleme.tags[0] ?? 'aide'} className="mt-0.5 size-11 max-md:hidden" />
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-6 gap-y-2">
            <div className="min-w-0 flex-1 basis-72">
              <h1 className="titre-section line-clamp-2 leading-snug max-md:line-clamp-1"><Link to={`/problemes/${salon.probleme._id}`} className="hover:text-accent">{salon.probleme.titre}</Link></h1>
              <p className="meta">{ouvert ? <>Salon d'aide, <span className={presents ? 'font-medium text-ok' : ''}>{compter(presents, 'présent')}</span> sur {salon.participants.length}</> : "Salon d'aide fermé"}</p>
            </div>
            <div className="flex items-center gap-2 max-md:hidden">
              <Participants salon={salon} />
              <span className="ml-auto" />
              {ouvert && (participe
                ? <button type="button" className="btn btn-petit" onClick={() => agir(() => quitterSalon(id))}>Quitter</button>
                : <button type="button" className="btn btn-petit btn-plein" onClick={entrer}>Rejoindre</button>)}
              {ouvert && peutFermer && <button type="button" className="btn btn-petit" onClick={() => setFermeture(true)}>Fermer</button>}
            </div>
          </div>
          <MenuDeroulant classe="md:hidden" label="Options du salon" classeBouton="geste justify-center" bouton={<Icon name="trois-points" plein className="size-6" />}>
            <Link to={`/problemes/${salon.probleme._id}`} className="menu-ligne"><Icon name="question" className="size-5 text-ink-2" />Ouvrir la question</Link>
            {ouvert && !participe && <button type="button" data-ferme className="menu-ligne" onClick={entrer}><Icon name="salon" className="size-5 text-ink-2" />Rejoindre le salon</button>}
            {ouvert && participe && <button type="button" data-ferme className="menu-ligne" onClick={() => agir(() => quitterSalon(id))}><Icon name="sortie" className="size-5 text-ink-2" />Quitter le salon</button>}
            {ouvert && peutFermer && <button type="button" data-ferme className="menu-ligne text-danger" onClick={() => setFermeture(true)}><Icon name="x" className="size-5" />Fermer le salon pour tous</button>}
          </MenuDeroulant>
        </div>
        {echec && <div className="mt-2"><Alert>{echec}</Alert></div>}
        {error && <p role="status" className="erreur">{error} Nouvel essai automatique.</p>}
        {!ouvert && <p className="mt-2 text-sm text-ink-2">{FERMETURES[salon.motifFermeture ?? 'MANUEL']} {salon.reponse && <Link to={`/problemes/${salon.probleme._id}#reponse-${salon.reponse}`} className="lien">Voir la réponse publiée</Link>}</p>}
      </header>
      <div role="group" aria-label="Partie du salon affichée" className="onglets carte shrink-0 border-b-0 max-md:px-0 xl:hidden">
        <button type="button" className="onglet flex-1 justify-center" aria-pressed={vue === 'echanges'} onClick={() => setVue('echanges')}><Icon name="salon" className="size-[18px] max-md:hidden" />Discussion</button>
        <button type="button" className="onglet flex-1 justify-center" aria-pressed={vue === 'solution'} onClick={() => setVue('solution')}><Icon name="fichier" className="size-[18px] max-md:hidden" />Solution{salon.document.version > 0 && <span className="meta">v{salon.document.version}</span>}</button>
        <button type="button" className="onglet flex-1 justify-center md:hidden" aria-pressed={vue === 'presents'} onClick={() => setVue('presents')}>Présents<span className="meta">{presents}</span></button>
      </div>
      <div className="grid min-h-0 flex-1 gap-4 xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div className={`carte min-h-0 min-w-0 overflow-hidden xl:flex ${vue === 'echanges' ? 'flex' : vue === 'presents' ? 'hidden md:flex' : 'hidden'} flex-col`}>
          <Echanges salon={salon} messages={messages} peutEcrire={ouvert && participe} onEnvoi={relire} onAjouter={ajouter} onRejoindre={entrer} />
        </div>
        {vue === 'presents' && <div className="carte flex min-h-0 min-w-0 flex-col overflow-hidden md:hidden"><Presents salon={salon} /></div>}
        <div className={`carte min-h-0 min-w-0 overflow-hidden xl:flex ${vue === 'solution' ? 'flex' : 'hidden'} flex-col`}>
          <Solution salon={salon} peutEcrire={ouvert && participe} brouillon={brouillon} setBrouillon={setBrouillon}
            onDocument={(document) => setSalon((s) => s && { ...s, document })}
            onPublie={(reponse) => navigate(`/problemes/${salon.probleme._id}#reponse-${reponse}`, { state: { flash: 'La solution du salon est publiée' } })} />
        </div>
      </div>
      {fermeture && (
        <ConfirmDialog titre="Fermer ce salon ?" action="Fermer le salon" neutre onClose={() => setFermeture(false)}
          onConfirm={async () => { await fermerSalon(id); await relire(); setFermeture(false) }}>
          <p>Personne ne pourra plus y écrire. Les échanges et la solution restent lisibles.</p>
        </ConfirmDialog>
      )}
    </div>
  )
}

/** Sur téléphone, le salon occupe tout l'écran : c'est la seule sortie. */
const Retour = () => <Link to="/salons" className="geste shrink-0 justify-center md:hidden" aria-label="Retour aux salons"><Icon name="chevron" className="size-6 rotate-90" /></Link>

function Participants({ salon }: { salon: DonneesSalon }) {
  return (
    <ul aria-label="Participants" className="flex -space-x-1">
      {salon.participants.slice(0, 6).map(({ user: m, present }) => (
        <li key={m._id} title={`${m.prenom} ${m.nom}${present ? ', présent' : ''}`}>
          <Link to={`/membres/${m._id}`} className="flex rounded-full bg-fond ring-2 ring-fond transition-transform motion-safe:hover:-translate-y-0.5">
            <span className={`flex ${present || salon.statut === 'FERME' ? '' : 'opacity-45'}`}><Avatar user={m} taille="md" enLigne={present} /></span><span className="sr-only">{m.prenom} {m.nom}{present && ', présent'}</span>
          </Link>
        </li>
      ))}
      {salon.participants.length > 6 && <li className="grid size-9 place-items-center rounded-full bg-surface-2 text-meta font-medium text-ink-2 ring-2 ring-fond">+{salon.participants.length - 6}</li>}
    </ul>
  )
}
