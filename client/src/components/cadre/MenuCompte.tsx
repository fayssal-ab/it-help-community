import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import type { Utilisateur } from '../../types'
import { Icon } from '../Icon'
import { Avatar } from '../ui'
import { ChoixTheme, Pastille } from './Affichage'
import { liensDe } from './liens'
import MenuDeroulant from './MenuDeroulant'

export default function MenuCompte({ user, onRaccourcis }: { user: Utilisateur; onRaccourcis: () => void }) {
  return (
    <MenuDeroulant label="Votre compte" classePanneau="top-full right-0 mt-3 w-[22rem]" classeBouton="group relative block rounded-full transition-[scale] duration-150 active:scale-95"
      bouton={<>
        <span className="grid size-10 max-md:size-11 place-items-center [&>*]:self-center"><Avatar user={user} taille="md" /></span>
        <span className="absolute right-0 bottom-0 grid size-4 place-items-center rounded-full bg-surface-2 text-ink ring-2 ring-fond group-hover:bg-line"><Icon name="chevron" className="size-3 stroke-[2.5] transition-transform duration-200 group-aria-expanded:rotate-180" /></span>
      </>}>
      <Contenu user={user} onRaccourcis={onRaccourcis} />
    </MenuDeroulant>
  )
}

function Contenu({ user, onRaccourcis }: { user: Utilisateur; onRaccourcis: () => void }) {
  const { logout } = useAuth()
  const [vue, setVue] = useState<'depart' | 'compte' | 'affichage'>('depart')
  const liens = liensDe(user).filter((l) => l.membre || l.roles)

  if (vue === 'affichage') {
    return (
      <>
        <div className="mb-1 flex items-center gap-2 px-1 py-1">
          <button type="button" autoFocus className="geste size-10 justify-center rounded-full" aria-label="Retour au menu" onClick={() => setVue('compte')}><Icon name="chevron" className="size-5 rotate-90" /></button>
          <p className="titre-carte">Affichage</p>
        </div>
        <ChoixTheme />
      </>
    )
  }
  return (
    <>
      <Link to="/profil" className="menu-ligne border border-line p-3">
        <span className="grid size-11 place-items-center [&>*]:self-center"><Avatar user={user} taille="md" /></span>
        <span className="min-w-0"><span className="block truncate font-semibold">{user.prenom} {user.nom}</span><span className="meta block font-normal">Voir votre profil</span></span>
      </Link>
      <div className="my-2 border-b border-line pb-2">
        {liens.map((l) => <Link key={l.to} to={l.to} className="menu-ligne"><Pastille icon={l.icon} />{l.label}</Link>)}
      </div>
      <button type="button" autoFocus={vue === 'compte'} className="menu-ligne" onClick={() => setVue('affichage')}><Pastille icon="lune" />Affichage<Icon name="chevron-droit" className="mr-1 ml-auto size-5 text-muted" /></button>
      <button type="button" data-ferme className="menu-ligne max-md:hidden" onClick={onRaccourcis}><Pastille icon="clavier" />Raccourcis clavier</button>
      <button type="button" className="menu-ligne" onClick={logout}><Pastille icon="sortie" />Se déconnecter</button>
    </>
  )
}
