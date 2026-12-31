/** Un salon d'aide : la question, l'échange en direct et la solution écrite en commun. */
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { messageErreur } from '../../api/erreurs'
import { auteurId } from '../../api/problemes'
import { fermerSalon, quitterSalon, rejoindreSalon } from '../../api/salons'
import { useAuth } from '../../auth/AuthContext'
import { Chargement, Erreur } from '../../components/commun/etats'
import ConfirmDialog from '../../components/commun/ConfirmDialog'
import Echanges from '../../components/salons/Echanges'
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
  const [vue, setVue] = useState<'echanges' | 'solution'>('echanges')
  const [brouillon, setBrouillon] = useState<string | null>(null)
  const [fermeture, setFermeture] = useState(false)
  const [echec, setEchec] = useState<string | null>(null)
  useTitre(salon ? `Salon : ${salon.probleme.titre}` : "Salon d'aide")

  if (!salon) return error ? <Erreur message={error} onRetry={relire} /> : <Chargement />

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

  /** Le code proposé dans l'échange rejoint la solution, à la suite de ce qui est déjà écrit. */
  function ajouter(code: string, langage: string) {
    const bloc = `\`\`\`${langage === 'texte' ? '' : langage}\n${code}\n\`\`\`\n`
    setBrouillon((b) => { const base = (b ?? salon!.document.contenu).trimEnd(); return `${base ? `${base}\n\n` : ''}${bloc}` })
    setVue('solution')
  }

  return (
    <div className="flex h-[calc(100dvh-7rem)] flex-col border-line md:h-dvh lg:border-r">
      <header className="border-b border-line px-4 py-3">
        <div className="flex flex-wrap items-start gap-x-6 gap-y-2">
          <div className="min-w-0 flex-1 basis-72">
            <p className="meta">Salon d'aide, {ouvert ? `${compter(presents, 'présent')} sur ${salon.participants.length}` : 'fermé'}</p>
            <h1 className="titre text-[17px] leading-snug"><Link to={`/problemes/${salon.probleme._id}`} className="hover:text-accent">{salon.probleme.titre}</Link></h1>
          </div>
          <div className="flex items-center gap-2">
            <Participants salon={salon} />
            {ouvert && (participe
              ? <button type="button" className="btn btn-petit" onClick={() => agir(() => quitterSalon(id))}>Quitter</button>
              : <button type="button" className="btn btn-petit btn-plein" onClick={() => agir(() => rejoindreSalon(id))}>Rejoindre</button>)}
            {ouvert && peutFermer && <button type="button" className="btn btn-petit" onClick={() => setFermeture(true)}>Fermer</button>}
          </div>
        </div>
        {echec && <div className="mt-2"><Alert>{echec}</Alert></div>}
        {error && <p role="status" className="erreur">{error} Nouvel essai automatique.</p>}
        {!ouvert && <p className="mt-2 text-sm text-ink-2">{FERMETURES[salon.motifFermeture ?? 'MANUEL']} {salon.reponse && <Link to={`/problemes/${salon.probleme._id}#reponse-${salon.reponse}`} className="lien">Voir la réponse publiée</Link>}</p>}
      </header>
      <div role="group" aria-label="Partie du salon affichée" className="onglets lg:hidden">
        <button type="button" className="onglet" aria-pressed={vue === 'echanges'} onClick={() => setVue('echanges')}>Échanges</button>
        <button type="button" className="onglet" aria-pressed={vue === 'solution'} onClick={() => setVue('solution')}>Solution</button>
      </div>
      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1fr)_30rem]">
        <div className={`min-h-0 min-w-0 lg:flex ${vue === 'echanges' ? 'flex' : 'hidden'} flex-col`}>
          <Echanges salon={salon} messages={messages} peutEcrire={ouvert && participe} onEnvoi={relire} onAjouter={ajouter} />
        </div>
        <div className={`min-h-0 min-w-0 border-line lg:flex lg:border-l ${vue === 'solution' ? 'flex' : 'hidden'} flex-col`}>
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

function Participants({ salon }: { salon: DonneesSalon }) {
  return (
    <ul aria-label="Participants" className="flex gap-1">
      {salon.participants.slice(0, 7).map(({ user: m, present }) => (
        <li key={m._id} title={`${m.prenom} ${m.nom}${present ? ', présent' : ''}`} className={present || salon.statut === 'FERME' ? '' : 'opacity-50'}>
          <Avatar user={m} taille="sm" enLigne={present} /><span className="sr-only">{m.prenom} {m.nom}{present && ', présent'}</span>
        </li>
      ))}
      {salon.participants.length > 7 && <li className="meta self-center pl-3">+{salon.participants.length - 7}</li>}
    </ul>
  )
}
