import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import type { AuteurProbleme, Role } from '../types'
import { imageUrl } from '../api/problemes'
import { Icon } from './Icon'
import { Picto, type PictoName } from './Pictos'
import { pale, ton, type Ton } from './dessins/outils'
import { passwordScore } from './password'

/** Une bulle en deux pièces qui s'emboîtent, la question et sa réponse. Le vide entre elles dessine l'invite du terminal. */
export function Symbole({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={`shrink-0 ${className}`}>
      <path d="M5 4h9.200l6 10-6 10H12l-6 5v-5H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3z" fill={ton('bleu')} />
      <path d="M18.300 4h4.700l7 7v10a3 3 0 0 1-3 3h-8.700l6-10z" fill={ton('corail')} />
    </svg>
  )
}

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 titre text-carte leading-6 font-extrabold tracking-[-0.025em]">
      <Symbole className="size-8" />IT Help Community
    </Link>
  )
}

type Visage = Pick<AuteurProbleme, 'prenom' | 'nom' | 'avatar'>
const TAILLES = { xs: 'size-5 text-[9px]', sm: 'size-7 text-mini', md: 'size-9 text-meta', lg: 'size-20 text-[27px]' }
const PASTILLES = { xs: 'size-1.5 ring-1 -right-px -bottom-px', sm: 'size-2.5 ring-2 -right-0.5 -bottom-0.5', md: 'size-3 ring-2 -right-0.5 -bottom-0.5', lg: 'size-4 ring-3 right-1 bottom-1' }
const TEINTES: Ton[] = ['bleu', 'corail', 'menthe', 'violet', 'ambre']

/** Photo du membre, ou ses initiales. Décoratif : le nom est toujours écrit à côté. */
export function Avatar({ user, taille = 'md', enLigne = false }: { user: Visage | null; taille?: keyof typeof TAILLES; enLigne?: boolean }) {
  const nom = user ? `${user.prenom}${user.nom}` : ''
  const teinte = TEINTES[[...nom].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % TEINTES.length]
  return (
    <span aria-hidden="true" className="relative inline-block shrink-0 self-start">
      {user?.avatar
        ? <img src={imageUrl(user.avatar)} alt="" className={`rounded-full object-cover outline -outline-offset-1 outline-ink/10 ${TAILLES[taille]}`} />
        : (
          <span className={`grid place-items-center rounded-full leading-none font-semibold tracking-[-0.02em] uppercase ${TAILLES[taille]} ${user ? '' : 'bg-surface-2 text-muted'}`}
            style={user ? { background: pale(teinte, 26), color: `color-mix(in srgb, var(--p-${teinte}) 52%, var(--ink))` } : undefined}>
            {user ? `${user.prenom[0]}${taille === 'xs' ? '' : user.nom[0]}` : '?'}
          </span>
        )}
      {enLigne && <span className={`absolute rounded-full bg-ok ring-fond ${PASTILLES[taille]}`} />}
    </span>
  )
}

/** Helper : le chevron du terminal. Admin : le bouclier, sur fond plein. */
export function RoleBadge({ role }: { role: Role }) {
  if (role === 'User') return null
  const admin = role === 'Admin'
  return (
    <span className={`inline-flex h-[18px] shrink-0 items-center gap-1 rounded-[5px] pr-1.5 pl-1 text-mini leading-none font-semibold ${admin ? 'bg-p-nuit text-fond' : ''}`}
      style={admin ? undefined : { background: pale('violet', 18), color: 'color-mix(in srgb, var(--p-violet) 70%, var(--ink))' }}>
      <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {admin ? <path d="M6 1 1.800 2.500v3C1.800 8.300 3.500 10 6 11c2.500-1 4.200-2.700 4.200-5.500v-3z" fill="currentColor" strokeWidth="1" /> : <path d="m2 2.500 3.500 3.500L2 9.500M7.500 10h3" />}
      </svg>
      {role}
    </span>
  )
}

/** Nom d'un membre et son rôle. Les profils sont réservés aux membres connectés. */
export function Membre({ auteur, className = '', role = true }: { auteur: AuteurProbleme | string | null | undefined; className?: string; role?: boolean }) {
  const { user } = useAuth()
  if (!auteur || typeof auteur === 'string') return <span className={`text-muted ${className}`}>Compte supprimé</span>
  const nom = `${auteur.prenom} ${auteur.nom}`
  return (
    <span className={`inline-flex min-w-0 items-center gap-1.5 ${className}`}>
      {user ? <Link to={`/membres/${auteur._id}`} className="truncate font-medium hover:underline">{nom}</Link> : <span className="truncate font-medium">{nom}</span>}
      {role && <RoleBadge role={auteur.role} />}
    </span>
  )
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="champ">
      <span className="label">{label}</span>
      {children}
      {error ? <span className="erreur">{error}</span> : hint && <span className="hint">{hint}</span>}
    </label>
  )
}

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'success' | 'info'; children: ReactNode }) {
  const [cls, icone] = ({ error: ['bg-danger/10 text-danger', 'urgent'], success: ['bg-ok-fond text-ok', 'check'], info: ['bg-accent-fond text-ink', 'aide'] } as const)[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium ${cls}`}>
      <Icon name={icone} className="mt-px size-[18px]" /><div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  )
}

export function PasswordMeter({ password }: { password: string }) {
  const score = passwordScore(password)
  const labels = ['trop faible', 'faible', 'moyen', 'bon', 'solide']
  return (
    <span className="mt-2 block" aria-live="polite">
      <span className="flex gap-1" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < score ? (score < 3 ? 'bg-attente' : 'bg-ok') : 'bg-line'}`} />)}
      </span>
      {password && <span className="hint">Mot de passe {labels[score]}. 8 caractères minimum, avec lettres et chiffres.</span>}
    </span>
  )
}

/** Titre d'une page, une phrase utile, et l'action principale à droite. */
export function EnTetePage({ titre, picto, children, action }: { titre: string; picto?: PictoName; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="carte flex flex-wrap items-center justify-between gap-x-6 gap-y-3 p-4">
      <div className="flex min-w-0 flex-1 basis-64 items-center gap-3.5">
        {picto && <Picto name={picto} className="size-11" />}
        <div className="min-w-0">
          <h1 className="titre-page">{titre}</h1>
          {children && <p className="mt-0.5 text-sm text-ink-2">{children}</p>}
        </div>
      </div>
      {action}
    </header>
  )
}
