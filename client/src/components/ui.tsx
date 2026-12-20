import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Role, Utilisateur } from '../types'
import { passwordScore } from './password'

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5 text-[17px] font-extrabold tracking-tight">
      <span className={`grid size-[34px] place-items-center rounded-[10px] font-mono text-[15px] font-extrabold ${dark ? 'bg-lime text-ink' : 'bg-ink text-lime'}`}>&gt;_</span>
      <span className={dark ? 'text-white' : 'text-text'}>
        IT Help <span className={`font-normal ${dark ? 'text-[#8D93AF]' : 'text-muted'}`}>Community</span>
      </span>
    </Link>
  )
}

const AVATAR_COLORS = ['bg-violet', 'bg-amber text-[#3A2500]', 'bg-green', 'bg-coral', 'bg-blue', 'bg-ink text-lime']

export function Avatar({ user, size = 'md' }: { user: Pick<Utilisateur, 'prenom' | 'nom' | 'id'>; size?: 'sm' | 'md' | 'post' | 'lg' }) {
  const color = AVATAR_COLORS[[...user.id].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
  const dim = { sm: 'size-[26px] text-[10.5px]', md: 'size-[34px] text-[12.5px]', post: 'size-11 text-[15px]', lg: 'size-16 text-xl' }[size]
  return (
    <span className={`grid shrink-0 place-items-center rounded-full font-bold text-white ${dim} ${color}`}>
      {user.prenom[0]}{user.nom[0]}
    </span>
  )
}

export function RoleBadge({ role }: { role: Role }) {
  if (role === 'User') return null
  const cls = role === 'Admin' ? 'bg-ink text-white' : 'bg-violet-bg text-violet'
  return <span className={`rounded-md px-1.5 py-px text-[10.5px] font-bold tracking-wide uppercase ${cls}`}>{role}</span>
}

export function Field({ label, error, hint, children }: { label: string; error?: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {error ? <span className="mt-1.5 block text-xs font-medium text-[#C2361A]">{error}</span> : hint && <span className="hint block">{hint}</span>}
    </label>
  )
}

export function Alert({ tone = 'error', children }: { tone?: 'error' | 'success' | 'info'; children: ReactNode }) {
  const cls = {
    error: 'border-[#FFCFC2] bg-coral-bg text-[#A8301A]',
    success: 'border-green/30 bg-green-bg text-[#0E6B47]',
    info: 'border-blue/20 bg-blue-bg text-[#1F4CC2]',
  }[tone]
  return <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-[11px] border px-3.5 py-2.5 text-[13px] ${cls}`}>{children}</div>
}

export function PasswordMeter({ password }: { password: string }) {
  const score = passwordScore(password)
  const labels = ['Trop faible', 'Faible', 'Moyen', 'Bon', 'Solide']
  const colors = ['bg-coral', 'bg-coral', 'bg-amber', 'bg-lime-dark', 'bg-green']
  return (
    <div className="mt-2" aria-live="polite">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i < score ? colors[score] : 'bg-line'}`} />)}
      </div>
      {password && <p className="hint">Mot de passe : <b>{labels[score]}</b> — 8 caractères minimum, avec lettres et chiffres.</p>}
    </div>
  )
}
