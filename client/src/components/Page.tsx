/** La colonne centrale et, sur grand écran, le contexte à droite. Sans `aside`, la page prend toute la largeur. */
import type { ReactNode } from 'react'

export default function Page({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  if (!aside) return <div className="min-h-dvh min-w-0 border-line lg:border-r">{children}</div>
  return (
    <div className="grid xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-h-dvh min-w-0 border-line md:border-r">{children}</div>
      <aside aria-label="À côté" className="sticky top-0 hidden max-h-screen self-start overflow-y-auto px-5 py-5 xl:block">{aside}</aside>
    </div>
  )
}

/** Un bloc de la colonne de droite. */
export function Bloc({ titre, action, children }: { titre: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-b border-line py-4 first:pt-0 last:border-b-0">
      <div className="mb-2 flex items-baseline justify-between gap-3"><h2 className="text-[13px] font-semibold">{titre}</h2>{action}</div>
      {children}
    </section>
  )
}
