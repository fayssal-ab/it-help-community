import { Link } from 'react-router-dom'
import { EnTetePage } from '../components/ui'
import { useTitre } from '../hooks/useTitre'

export default function NotFound() {
  useTitre('Page introuvable')
  return (
    <EnTetePage titre="Cette page n'existe pas">
      L'adresse est peut-être incomplète, ou la publication a été supprimée. Reprenez depuis <Link to="/" className="lien">l'accueil</Link> ou <Link to="/recherche" className="lien">la recherche</Link>.
    </EnTetePage>
  )
}
