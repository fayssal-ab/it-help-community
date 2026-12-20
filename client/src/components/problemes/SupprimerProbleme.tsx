import { useState } from 'react'
import { supprimerProbleme } from '../../api/problemes'
import type { Probleme } from '../../types'
import ConfirmDialog from '../commun/ConfirmDialog'
import { Icon } from '../Icon'

export default function SupprimerProbleme({ probleme, onDeleted }: { probleme: Probleme; onDeleted: () => void }) {
  const [ouvert, setOuvert] = useState(false)
  return (
    <>
      <button type="button" className="btn text-[#C2361A] hover:border-[#C2361A]" onClick={() => setOuvert(true)}>
        <Icon name="trash" className="size-4" />Supprimer
      </button>
      {ouvert && (
        <ConfirmDialog titre="Supprimer ce problème ?" action="Supprimer définitivement" onClose={() => setOuvert(false)}
          onConfirm={async () => { await supprimerProbleme(probleme._id); setOuvert(false); onDeleted() }}>
          <p>« <b className="break-words text-text">{probleme.titre}</b> » sera supprimé. Cette action est définitive : il ne pourra pas être récupéré.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
