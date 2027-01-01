import { supprimerProbleme } from '../../api/problemes'
import type { Probleme } from '../../types'
import ConfirmDialog from '../commun/ConfirmDialog'

export default function SupprimerProbleme({ probleme, onClose, onDeleted }: { probleme: Probleme; onClose: () => void; onDeleted: () => void }) {
  return (
    <ConfirmDialog titre="Supprimer cette publication ?" action="Supprimer définitivement" onClose={onClose}
      onConfirm={async () => { await supprimerProbleme(probleme._id); onClose(); onDeleted() }}>
      <p>« <b className="break-words text-ink">{probleme.titre}</b> » sera supprimé définitivement.</p>
    </ConfirmDialog>
  )
}
