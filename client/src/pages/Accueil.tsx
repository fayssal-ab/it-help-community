/** Page d'accueil publique (maquette 01, version simple). */
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { Icon } from '../components/Icon'
import { Logo } from '../components/ui'

const ETAPES = [
  { n: '01', t: 'Décrivez', d: 'Titre, catégorie, message d’erreur : publiez votre problème en quelques minutes.' },
  { n: '02', t: 'Recevez des réponses', d: 'Les Helpers proposent des solutions, tout le monde peut commenter.' },
  { n: '03', t: 'Clôturez', d: 'Acceptez la solution qui marche : elle aidera les prochains.' },
]

export default function Accueil() {
  const { user } = useAuth()
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="flex gap-2">
          {user ? (
            <Link to="/problemes" className="btn btn-ink">Ouvrir le fil <Icon name="arrow" className="size-4" /></Link>
          ) : (
            <>
              <Link to="/connexion" className="btn btn-ghost">Se connecter</Link>
              <Link to="/inscription" className="btn btn-ink">Créer un compte</Link>
            </>
          )}
        </nav>
      </header>
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-20">
        <p className="font-mono text-sm text-lime-dark">$ help --community</p>
        <h1 className="mt-3 max-w-3xl text-5xl leading-[1.05] font-extrabold tracking-tight">
          Un problème informatique ?<br /><span className="bg-lime px-2">La communauté répond.</span>
        </h1>
        <p className="mt-5 max-w-xl text-[16px] text-muted">
          IT Help Community réunit ceux qui ont un problème et ceux qui savent le résoudre. Les solutions restent en ligne pour aider les suivants.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={user ? '/problemes/nouveau' : '/inscription'} className="btn btn-lime px-5 py-3">Publier un problème</Link>
          <Link to={user ? '/problemes' : '/connexion'} className="btn px-5 py-3">Voir les problèmes résolus</Link>
        </div>
        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {ETAPES.map((e) => (
            <div key={e.n} className="card p-6">
              <span className="font-mono text-sm font-bold text-lime-dark">{e.n}</span>
              <h2 className="mt-2 text-[17px] font-bold">{e.t}</h2>
              <p className="mt-1.5 text-muted">{e.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
