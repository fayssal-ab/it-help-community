import { useState } from 'react'
import { supprimerProbleme } from '../../api/problemes'
import type { Probleme } from '../../types'
import ConfirmDialog from '../commun/ConfirmDialog'

export default function SupprimerProbleme({ probleme, onDeleted }: { probleme: Probleme; onDeleted: () => void }) {
  const [ouvert, setOuvert] = useState(false)
  return (
    <>
      <button type="button" className="action text-danger" onClick={() => setOuvert(true)}>
        Supprimer
      </button>
      {ouvert && (
        <ConfirmDialog titre="Supprimer cette publication ?" action="Supprimer définitivement" onClose={() => setOuvert(false)}
          onConfirm={async () => { await supprimerProbleme(probleme._id); setOuvert(false); onDeleted() }}>
          <p>« <b className="break-words text-ink">{probleme.titre}</b> » sera supprimé définitivement.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
