import { useState } from 'react'
import { marquer } from '../../api/social'
import { useAuth } from '../../auth/AuthContext'
import { Icon } from '../Icon'

export default function BoutonSignet({ id, initial, onChange }: { id: string; initial: boolean; onChange?: (signet: boolean) => void }) {
  const { user } = useAuth()
  const [signet, setSignet] = useState(initial)
  const [echec, setEchec] = useState(false)
  if (!user) return null

  async function basculer() {
    const suivant = !signet
    setSignet(suivant)
    setEchec(false)
    try {
      await marquer(id, suivant)
      onChange?.(suivant)
    } catch {
      setSignet(!suivant)
      setEchec(true)
    }
  }

  return (
    <>
      {echec && <span role="alert" className="text-[13px] text-danger">Signet non enregistré</span>}
      <button type="button" className="geste" aria-pressed={signet} aria-label={signet ? 'Retirer des signets' : 'Ajouter aux signets'} title={signet ? 'Retirer des signets' : 'Ajouter aux signets'} onClick={basculer}>
        <Icon name="signet" plein={signet} />
      </button>
    </>
  )
}
