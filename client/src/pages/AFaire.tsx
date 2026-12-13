/**
 * Page temporaire pour les écrans des parties 2 et 3.
 * Remplacez-la dans App.tsx par votre vraie page quand elle est prête.
 */
import { Icon } from '../components/Icon'

export default function AFaire({ titre, partie, besoins, maquette }: { titre: string; partie: 2 | 3; besoins: string; maquette: string }) {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-[26px] font-extrabold tracking-tight">{titre}</h1>
      <div className="card mt-6 flex gap-4 border-dashed p-6">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-bg text-[#B86E00]"><Icon name="edit" /></span>
        <div>
          <p className="font-bold">À coder — Partie {partie}</p>
          <p className="mt-1 text-muted">Besoins : {besoins}. Maquette : <span className="font-mono text-[12.5px]">{maquette}</span>.</p>
          <p className="mt-1 text-muted">Voir <span className="font-mono text-[12.5px]">docs/TACHES.md</span> pour la liste des tâches.</p>
        </div>
      </div>
    </div>
  )
}
