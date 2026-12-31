/** La colonne centrale (des cartes espacées) et, sur grand écran, le contexte à droite. `large` : sans limite de lecture. */
import type { ReactNode } from 'react'

export default function Page({ children, aside, large = false }: { children: ReactNode; aside?: ReactNode; large?: boolean }) {
  const colonne = `mx-auto w-full min-w-0 space-y-4 max-md:space-y-2 max-md:[&>.rounded-lg]:mx-2 ${large ? 'max-w-[68rem]' : 'max-w-[43rem]'}`
  if (!aside) return <div className="py-2 md:px-4 md:py-4"><div className={colonne}>{children}</div></div>
  return (
    <div className="grid gap-4 py-2 md:px-4 md:py-4 xl:grid-cols-[minmax(0,1fr)_20rem]">
      <div className={colonne}>{children}</div>
      <aside aria-label="À côté" className="sticky top-[4.5rem] hidden max-h-[calc(100dvh-4.5rem)] space-y-4 self-start overflow-y-auto pb-4 [scrollbar-width:none] xl:block">{aside}</aside>
    </div>
  )
}

/** Une carte de la colonne de droite. */
export function Bloc({ titre, action, children }: { titre: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="carte p-4">
      <div className="mb-3 flex items-baseline justify-between gap-3"><h2 className="titre-section">{titre}</h2>{action}</div>
      {children}
    </section>
  )
}
