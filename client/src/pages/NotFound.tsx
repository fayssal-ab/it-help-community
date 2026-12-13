import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="font-mono text-5xl font-bold text-lime-dark">404</p>
        <p className="mt-3 text-muted">Cette page n'existe pas.</p>
        <Link to="/" className="btn btn-ink mt-6">Retour à l'accueil</Link>
      </div>
    </div>
  )
}
