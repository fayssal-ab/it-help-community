/** Toutes les notifications du membre, groupées par jour. */
import { useSearchParams } from 'react-router-dom'
import { Chargement, Erreur, Vide } from '../../components/commun/etats'
import PaginationListe from '../../components/commun/PaginationListe'
import { CommunautesActives, MembresEnLigne } from '../../components/Contexte'
import { Icon } from '../../components/Icon'
import LigneNotification from '../../components/notifications/LigneNotification'
import { useNonLues } from '../../components/notifications/nonLues'
import { useListe } from '../../components/notifications/useListe'
import Page from '../../components/Page'
import { Alert } from '../../components/ui'
import { useTitre } from '../../hooks/useTitre'
import type { NotificationMembre } from '../../types'

const JOUR = 86_400_000

function jourDe(iso: string) {
  const minuit = (d: Date) => new Date(d).setHours(0, 0, 0, 0)
  const ecart = Math.round((minuit(new Date()) - minuit(new Date(iso))) / JOUR)
  if (ecart <= 0) return "Aujourd'hui"
  if (ecart === 1) return 'Hier'
  const texte = new Date(iso).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  return texte[0].toUpperCase() + texte.slice(1)
}

function parJour(liste: NotificationMembre[]) {
  const jours = new Map<string, NotificationMembre[]>()
  for (const n of liste) {
    const jour = jourDe(n.createdAt)
    jours.set(jour, [...(jours.get(jour) ?? []), n])
  }
  return [...jours]
}

export default function Notifications() {
  const [params, setParams] = useSearchParams()
  const seules = params.get('vue') === 'non-lues'
  const page = Math.max(1, Number.parseInt(params.get('page') ?? '1', 10) || 1)
  const { data, error, loading, reload, echec, toutMarquer, marquer, estLue } = useListe({ page, nonLues: seules })
  const nonLues = useNonLues()
  useTitre('Notifications')

  const aller = (vue: boolean, p = 1) => setParams({ ...(vue && { vue: 'non-lues' }), ...(p > 1 && { page: String(p) }) })
  const liste = data?.notifications.filter((n) => !seules || !estLue(n)) ?? []

  return (
    <Page aside={<><MembresEnLigne /><CommunautesActives /></>}>
      <header className="carte px-4 pt-4">
        <div className="flex min-h-10 flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h1 className="titre-page">Notifications</h1>
          {nonLues > 0 && <button type="button" className="btn btn-petit" onClick={toutMarquer}><Icon name="check" className="size-4" />Tout marquer comme lu</button>}
        </div>
        <div role="group" aria-label="Notifications affichées" className="onglets mt-2 border-b-0 px-0">
          <button type="button" className="onglet" aria-pressed={!seules} onClick={() => aller(false)}>Toutes</button>
          <button type="button" className="onglet" aria-pressed={seules} onClick={() => aller(true)}>Non lues{nonLues > 0 && <span className="tabular-nums">{nonLues}</span>}</button>
        </div>
      </header>
      {echec && <Alert>{echec}</Alert>}
      {loading ? <Chargement />
        : error || !data ? <Erreur message={error ?? 'Réponse du serveur illisible'} onRetry={reload} />
        : liste.length === 0 ? (
          page > 1 ? <Vide titre="Cette page est vide"><button type="button" className="btn mt-2" onClick={() => aller(seules)}>Revenir à la première page</button></Vide>
            : <Vide illustration="notifications" titre={seules ? 'Vous avez tout lu' : 'Aucune notification'}>{!seules && 'Les réponses, commentaires et réactions à vos publications arriveront ici.'}</Vide>
        ) : parJour(liste).map(([jour, ns]) => (
          <section key={jour} aria-label={jour} className="carte p-2">
            <h2 className="titre-section px-2 pt-1.5 pb-1">{jour}</h2>
            <ul>{ns.map((n) => <li key={n._id}><LigneNotification notification={n} lue={estLue(n)} onOuvrir={marquer} /></li>)}</ul>
          </section>
        ))}
      {data && <PaginationListe pagination={data.pagination} onPage={(p) => { aller(seules, p); window.scrollTo(0, 0) }} />}
    </Page>
  )
}
