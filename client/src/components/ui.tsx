import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import type { AuteurProbleme, Role } from '../types'
import { imageUrl } from '../api/problemes'
import { passwordScore } from './password'

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-[15px] font-semibold tracking-[-0.011em]">
      <img src="/favicon.svg" alt="" className="size-7" />IT Help Community
    </Link>
  )
}

type Visage = Pick<AuteurProbleme, 'prenom' | 'nom' | 'avatar'>
const TAILLES = { xs: 'size-5 text-[9px]', sm: 'size-7 text-[11px]', md: 'size-9 text-[13px]', lg: 'size-20 text-2xl' }
// Teintes ardoise et sourdes : l'avatar identifie sans attirer plus que le texte
const TEINTES = ['bg-[#475569]', 'bg-[#3f6212]', 'bg-[#9a3412]', 'bg-[#1e40af]', 'bg-[#6b21a8]', 'bg-[#115e59]', 'bg-[#9f1239]', 'bg-[#854d0e]']

/** Photo du membre, ou ses initiales. Décoratif : le nom est toujours écrit à côté. */
export function Avatar({ user, taille = 'md', enLigne = false }: { user: Visage | null; taille?: keyof typeof TAILLES; enLigne?: boolean }) {
  const nom = user ? `${user.prenom}${user.nom}` : ''
  const teinte = TEINTES[[...nom].reduce((n, c) => n + c.charCodeAt(0), 0) % TEINTES.length]
  return (
    <span aria-hidden="true" className="relative inline-block shrink-0 self-start">
      {user?.avatar
        ? <img src={imageUrl(user.avatar)} alt="" className={`rounded-full object-cover ${TAILLES[taille]}`} />
        : <span className={`grid place-items-center rounded-full font-medium text-white uppercase ${TAILLES[taille]} ${user ? teinte : 'bg-line-2'}`}>{user ? `${user.prenom[0]}${taille === 'xs' ? '' : user.nom[0]}` : '?'}</span>}
      {enLigne && <span className={`absolute size-2.5 rounded-full bg-ok ring-2 ring-fond ${taille === 'lg' ? 'right-1.5 bottom-1.5' : '-right-px -bottom-px'}`} />}
    </span>
  )
}

export function RoleBadge({ role }: { role: Role }) {
  if (role === 'User') return null
  return <span className="rounded border border-line-2 px-1 text-[11px] leading-4 font-medium text-ink-2">{role}</span>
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
  const cls = { error: 'border-danger/40 text-danger', success: 'border-ok/40 text-ok', info: 'border-line text-ink-2' }[tone]
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-md border bg-surface px-3.5 py-2.5 text-sm ${cls}`}>{children}</div>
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
export function EnTetePage({ titre, children, action }: { titre: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-line px-4 py-4">
      <div className="min-w-0">
        <h1 className="titre-page">{titre}</h1>
        {children && <p className="mt-0.5 text-sm text-ink-2">{children}</p>}
      </div>
      {action}
    </header>
  )
}
