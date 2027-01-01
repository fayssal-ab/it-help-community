import { Link, useLocation, useNavigate } from 'react-router-dom'
import Page from '../components/Page'
import { Illustration } from '../components/Pictos'
import { useTitre } from '../hooks/useTitre'

export default function NotFound() {
  useTitre('Page introuvable')
  const navigate = useNavigate()
  const { key } = useLocation()
  return (
    <Page>
      <section className="carte px-6 py-12 text-center">
        <Illustration name="introuvable" className="mx-auto mb-6 h-44 w-auto" />
        <h1 className="titre-page">Cette page n'existe pas</h1>
        <p className="mx-auto mt-1 max-w-md text-ink-2">L'adresse est peut-être incomplète, ou la publication a été supprimée.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/" className="btn btn-plein">Aller à l'accueil</Link>
          <Link to="/recherche" className="btn">Rechercher</Link>
          {key !== 'default' && <button type="button" className="btn" onClick={() => navigate(-1)}>Page précédente</button>}
        </div>
      </section>
    </Page>
  )
}
