import type { ReactNode } from 'react'
import { Logo } from './ui'

/** Mise en page des écrans d'inscription et de connexion (maquettes 02 et 03). */
export default function AuthShell({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-[#C9CCE0] lg:flex">
        <Logo dark />
        <div>
          <p className="font-mono text-sm text-lime">$ help --community</p>
          <h2 className="mt-3 max-w-md text-4xl leading-tight font-extrabold tracking-tight text-white">
            Un problème informatique ? <span className="text-lime">La communauté répond.</span>
          </h2>
          <p className="mt-4 max-w-md text-[15px] text-[#AEB3CF]">
            Décrivez votre souci, recevez des solutions de Helpers, et gardez une trace des problèmes résolus pour aider les suivants.
          </p>
          <pre className="mt-8 max-w-md rounded-xl bg-ink-2 p-4 font-mono text-[12.5px] leading-relaxed text-[#D8DBEE]">
            <span className="text-[#6E7493]"># Exemple de problème résolu</span>{'\n'}
            <span className="text-[#FF8A70]">ERR_NAME_NOT_RESOLVED</span>{'\n'}
            <span className="text-lime">✓</span> ipconfig /flushdns
          </pre>
        </div>
        <p className="text-xs text-[#6E7493]">EMSI · 4IIR · Groupe 22 — Mini-projet NoSQL</p>
      </section>
      <section className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-8 lg:hidden"><Logo /></div>
          <h1 className="text-[26px] font-extrabold tracking-tight">{title}</h1>
          <p className="mt-1.5 mb-7 text-muted">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  )
}
